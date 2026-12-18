const crypto = require('crypto');
const { Company, User, Job, Candidate, Employee, Leave, LearningPath, Conversation, PolicyDocument, Workflow } = require('../models');

function createInviteCode() {
  return `TF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

async function ensureDefaultTenantAndMigrate() {
  let company = await Company.findOne({ slug: 'northstar-labs' });
  if (!company) {
    company = await Company.create({
      name: 'Northstar Labs',
      slug: 'northstar-labs',
      inviteCode: createInviteCode()
    });
  }

  // One-time, backwards-compatible migration: existing single-workspace data
  // is assigned to the original demo workspace. New data is always tenant-scoped.
  const models = [User, Job, Candidate, Employee, Leave, LearningPath, Conversation, PolicyDocument, Workflow];
  for (const Model of models) {
    await Model.updateMany(
      { $or: [{ tenantId: { $exists: false } }, { tenantId: null }] },
      { $set: { tenantId: company._id } }
    );
  }
  return company;
}

module.exports = { ensureDefaultTenantAndMigrate, createInviteCode };
