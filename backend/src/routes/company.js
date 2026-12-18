const express = require('express');
const { requireAuth, allowRoles } = require('../middleware/auth');
const { Company } = require('../models');
const { createInviteCode } = require('../services/tenantMigration');
const router = express.Router();

router.use(requireAuth);

router.get('/me', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const company = await Company.findById(req.tenantId).select('name slug inviteCode status createdAt');
    if (!company) return res.status(404).json({ message: 'Company workspace not found.' });
    res.json({
      company: {
        id: company._id,
        name: company.name,
        slug: company.slug,
        status: company.status,
        inviteCode: req.user.role === 'admin' ? company.inviteCode : undefined,
        createdAt: company.createdAt
      },
      permissions: { canManageInvites: req.user.role === 'admin' }
    });
  } catch (error) { next(error); }
});

router.post('/invite-code/rotate', allowRoles('admin'), async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.tenantId,
      { inviteCode: createInviteCode() },
      { new: true, runValidators: true }
    ).select('name inviteCode');
    if (!company) return res.status(404).json({ message: 'Company workspace not found.' });
    res.json({ company: { name: company.name, inviteCode: company.inviteCode }, message: 'A new invite code has been generated. The old code no longer works.' });
  } catch (error) { next(error); }
});

module.exports = router;
