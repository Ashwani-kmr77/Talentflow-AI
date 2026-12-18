const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');
const { jwtSecret } = require('../config/env');
const { requireAuth } = require('../middleware/auth');
const { createInviteCode } = require('../services/tenantMigration');
const router = express.Router();

function tokenFor(user) {
  return jwt.sign({ sub: user._id }, jwtSecret, { expiresIn: '12h' });
}

function publicUser(user) {
  const company = user.tenantId && typeof user.tenantId === 'object'
    ? { id: user.tenantId._id, name: user.tenantId.name, slug: user.tenantId.slug }
    : null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    company
  };
}

async function sendAuthenticatedUser(res, user, status = 200, extra = {}) {
  await user.populate('tenantId', 'name slug status');
  return res.status(status).json({ token: tokenFor(user), user: publicUser(user), ...extra });
}

// Create a new company workspace. The registering person becomes that
// workspace's company admin; this does not grant access to any other company.
router.post('/register', async (req, res, next) => {
  let company;
  try {
    const { name, email, password, companyName, inviteCode } = req.body;
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required.' });
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists. Please sign in instead.' });
    }

    let role = 'admin';
    if (inviteCode) {
      // Joining an existing company requires its invite code. New members are HR users.
      company = await Company.findOne({ inviteCode: String(inviteCode).trim().toUpperCase(), status: 'active' });
      if (!company) return res.status(400).json({ message: 'Company invite code is invalid or inactive.' });
      role = 'hr';
    } else {
      const normalizedCompanyName = String(companyName || '').trim();
      if (normalizedCompanyName.length < 2) {
        return res.status(400).json({ message: 'Enter your company name to create a new workspace, or provide an invite code to join an existing one.' });
      }
      const baseSlug = normalizedCompanyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'company';
      company = await Company.create({
        name: normalizedCompanyName,
        slug: `${baseSlug}-${require('crypto').randomBytes(3).toString('hex')}`,
        inviteCode: createInviteCode()
      });
    }

    try {
      const user = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash: await bcrypt.hash(String(password), 12),
        role,
        tenantId: company._id,
        department: 'People Operations'
      });
      if (role === 'admin' && !company.createdBy) {
        company.createdBy = user._id;
        await company.save();
      }
      const extra = role === 'admin'
        ? { workspaceCreated: true, inviteCode: company.inviteCode, message: 'Company workspace created. Save the invite code to add HR teammates.' }
        : { workspaceCreated: false, message: `You joined ${company.name}.` };
      return sendAuthenticatedUser(res, user, 201, extra);
    } catch (error) {
      if (role === 'admin' && company) await Company.deleteOne({ _id: company._id, createdBy: null }).catch(() => {});
      throw error;
    }
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).populate('tenantId', 'name slug status');
    if (!user || !user.active || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    if (!user.tenantId || user.tenantId.status !== 'active') {
      return res.status(403).json({ message: 'Your company workspace is unavailable. Contact your workspace administrator.' });
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
