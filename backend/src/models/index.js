const mongoose = require('mongoose');
const { Schema } = mongoose;

const companySchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  inviteCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

const tenantField = { type: Schema.Types.ObjectId, ref: 'Company', index: true };

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  // admin = company owner/admin; hr = HR team member; employee = employee portal user.
  role: { type: String, enum: ['admin', 'hr', 'employee'], default: 'employee' },
  tenantId: tenantField,
  department: { type: String, default: 'People Operations' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const jobSchema = new Schema({
  tenantId: tenantField,
  title: { type: String, required: true, trim: true },
  department: { type: String, default: 'Engineering' },
  location: { type: String, default: 'Hybrid' },
  employmentType: { type: String, default: 'Full-time' },
  description: { type: String, default: '' },
  requiredSkills: [{ type: String, trim: true }],
  minExperience: { type: Number, default: 0 },
  status: { type: String, enum: ['Open', 'On hold', 'Closed'], default: 'Open' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const candidateSchema = new Schema({
  tenantId: tenantField,
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true, default: '' },
  phone: { type: String, default: '' },
  headline: { type: String, default: '' },
  skills: [{ type: String }],
  experienceYears: { type: Number, default: 0 },
  education: { type: String, default: '' },
  summary: { type: String, default: '' },
  resumeFileName: { type: String, default: '' },
  resumeText: { type: String, default: '' },
  job: { type: Schema.Types.ObjectId, ref: 'Job', default: null },
  matchScore: { type: Number, default: null },
  matchExplanation: { type: String, default: '' },
  status: { type: String, enum: ['New', 'Reviewing', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'], default: 'New' },
  reviewerNotes: { type: String, default: '' }
}, { timestamps: true });

const employeeSchema = new Schema({
  tenantId: tenantField,
  name: { type: String, required: true },
  email: { type: String, lowercase: true, default: '' },
  role: { type: String, default: 'Employee' },
  department: { type: String, default: 'Engineering' },
  location: { type: String, default: 'Noida' },
  skills: [{ type: String }],
  manager: { type: String, default: '' },
  joinedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'On leave', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const leaveSchema = new Schema({
  tenantId: tenantField,
  employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeName: { type: String, required: true },
  type: { type: String, enum: ['Annual', 'Sick', 'Personal', 'Unpaid'], default: 'Annual' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Declined'], default: 'Pending' }
}, { timestamps: true });

const learningSchema = new Schema({
  tenantId: tenantField,
  user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  targetRole: { type: String, required: true },
  currentSkills: [{ type: String }],
  path: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });

const conversationSchema = new Schema({
  tenantId: tenantField,
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [{ role: String, content: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });


const policyDocumentSchema = new Schema({
  tenantId: tenantField,
  title: { type: String, required: true, trim: true, maxlength: 120 },
  content: { type: String, required: true, maxlength: 100000 },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const workflowSchema = new Schema({
  tenantId: tenantField,
  title: { type: String, required: true },
  type: { type: String, enum: ['Interview', 'Onboarding', 'Notification', 'Review', 'Other'], default: 'Other' },
  description: { type: String, default: '' },
  dueDate: { type: Date, default: null },
  owner: { type: String, default: 'HR Team' },
  status: { type: String, enum: ['Pending', 'In progress', 'Completed'], default: 'Pending' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = {
  Company: mongoose.model('Company', companySchema),
  User: mongoose.model('User', userSchema),
  Job: mongoose.model('Job', jobSchema),
  Candidate: mongoose.model('Candidate', candidateSchema),
  Employee: mongoose.model('Employee', employeeSchema),
  Leave: mongoose.model('Leave', leaveSchema),
  LearningPath: mongoose.model('LearningPath', learningSchema),
  Conversation: mongoose.model('Conversation', conversationSchema),
  PolicyDocument: mongoose.model('PolicyDocument', policyDocumentSchema),
  Workflow: mongoose.model('Workflow', workflowSchema)
};
