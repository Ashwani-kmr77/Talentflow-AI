const express = require('express');
const multer = require('multer');
const { requireAuth, allowRoles } = require('../middleware/auth');
const { callAI } = require('../services/aiClient');
const { Job, Candidate, Employee, Leave, LearningPath, Conversation, PolicyDocument, Workflow } = require('../models');
const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const valid = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    cb(valid ? null : new Error('Only PDF resumes are supported.'), valid);
  }
});

// All HR data routes require a signed-in user. req.tenantId comes from the
// authenticated database user, never from a tenant ID supplied by the browser.
router.use(requireAuth);

router.get('/dashboard/summary', async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const [jobs, candidates, employees, interviews, learning, recent, statusCounts] = await Promise.all([
      Job.countDocuments({ tenantId, status: 'Open' }),
      Candidate.countDocuments({ tenantId }),
      Employee.countDocuments({ tenantId, status: 'Active' }),
      Candidate.countDocuments({ tenantId, status: 'Interview' }),
      LearningPath.countDocuments({ tenantId }),
      Candidate.find({ tenantId }).sort({ createdAt: -1 }).limit(6).select('name headline status matchScore createdAt job').populate('job', 'title'),
      Candidate.aggregate([{ $match: { tenantId } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    const pipeline = ['New', 'Reviewing', 'Shortlisted', 'Interview', 'Offer', 'Hired'].map(status => ({ status, count: statusCounts.find(x => x._id === status)?.count || 0 }));
    res.json({ metrics: { openJobs: jobs, candidates, employees, interviews, learningPaths: learning }, pipeline, recentCandidates: recent });
  } catch (error) { next(error); }
});

router.get('/jobs', async (req, res, next) => {
  try { res.json({ jobs: await Job.find({ tenantId: req.tenantId }).sort({ createdAt: -1 }) }); }
  catch (error) { next(error); }
});

router.post('/jobs', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const { title, department, location, employmentType, description, requiredSkills, minExperience } = req.body;
    if (!title) return res.status(400).json({ message: 'Job title is required.' });
    const skills = Array.isArray(requiredSkills) ? requiredSkills : String(requiredSkills || '').split(',').map(s => s.trim()).filter(Boolean);
    const job = await Job.create({
      tenantId: req.tenantId, title, department, location, employmentType, description,
      requiredSkills: skills, minExperience: Number(minExperience || 0), createdBy: req.user._id
    });
    res.status(201).json({ job });
  } catch (error) { next(error); }
});

router.get('/candidates', async (req, res, next) => {
  try {
    const candidates = await Candidate.find({ tenantId: req.tenantId }).sort({ createdAt: -1 }).limit(100).populate('job', 'title department');
    res.json({ candidates });
  } catch (error) { next(error); }
});

router.post('/candidates/upload', allowRoles('admin', 'hr'), upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF resume to upload.' });
    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: 'application/pdf' }), req.file.originalname);
    const parsed = await callAI('/api/resume/parse', { method: 'POST', body: form });
    let match = null;
    if (req.body.jobId) {
      const job = await Job.findOne({ _id: req.body.jobId, tenantId: req.tenantId });
      if (!job) return res.status(404).json({ message: 'The selected job does not exist in your company workspace.' });
      match = await callAI('/api/matching/score', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate: parsed.candidate, job: { title: job.title, requiredSkills: job.requiredSkills, minExperience: job.minExperience } })
      });
    }
    const candidate = await Candidate.create({
      tenantId: req.tenantId,
      name: parsed.candidate.name || req.body.name || 'Candidate',
      email: parsed.candidate.email || '', phone: parsed.candidate.phone || '',
      headline: parsed.candidate.headline || '', skills: parsed.candidate.skills || [],
      experienceYears: parsed.candidate.experienceYears || 0, education: parsed.candidate.education || '',
      summary: parsed.candidate.summary || '', resumeText: parsed.extractedText || '',
      resumeFileName: req.file.originalname, job: req.body.jobId || null,
      matchScore: match?.score ?? null, matchExplanation: match?.explanation || ''
    });
    res.status(201).json({ candidate, extractionNotes: parsed.notes || [] });
  } catch (error) { next(error); }
});

router.patch('/candidates/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const allowed = ['New', 'Reviewing', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid candidate status.' });
    const candidate = await Candidate.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status: req.body.status, reviewerNotes: req.body.reviewerNotes || '' },
      { new: true, runValidators: true }
    ).populate('job', 'title');
    if (!candidate) return res.status(404).json({ message: 'Candidate not found in your company workspace.' });
    res.json({ candidate });
  } catch (error) { next(error); }
});

router.get('/employees', async (req, res, next) => {
  try { res.json({ employees: await Employee.find({ tenantId: req.tenantId }).sort({ name: 1 }).limit(500) }); }
  catch (error) { next(error); }
});

router.post('/employees', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const { name, email, role, department, location, skills, manager, joinedAt, status } = req.body;
    const employee = await Employee.create({ tenantId: req.tenantId, name, email, role, department, location, skills, manager, joinedAt, status });
    res.status(201).json({ employee });
  } catch (error) { next(error); }
});

router.get('/leaves', async (req, res, next) => {
  try {
    const filter = { tenantId: req.tenantId };
    if (!['admin', 'hr'].includes(req.user.role)) filter.employee = req.user._id;
    res.json({ leaves: await Leave.find(filter).sort({ createdAt: -1 }) });
  } catch (error) { next(error); }
});

router.post('/leaves', async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) return res.status(400).json({ message: 'Provide a valid start and end date.' });
    const leave = await Leave.create({ tenantId: req.tenantId, employee: req.user._id, employeeName: req.user.name, type, startDate, endDate, reason });
    res.status(201).json({ leave });
  } catch (error) { next(error); }
});

router.patch('/leaves/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    if (!['Approved', 'Declined'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid leave status.' });
    const leave = await Leave.findOneAndUpdate({ _id: req.params.id, tenantId: req.tenantId }, { status: req.body.status }, { new: true });
    if (!leave) return res.status(404).json({ message: 'Leave request not found in your company workspace.' });
    res.json({ leave });
  } catch (error) { next(error); }
});

router.get('/learning/paths', async (req, res, next) => {
  try {
    const paths = await LearningPath.find({ tenantId: req.tenantId, $or: [{ user: req.user._id }, { user: null }] }).sort({ createdAt: -1 }).limit(20);
    res.json({ paths });
  } catch (error) { next(error); }
});

router.post('/learning/path', async (req, res, next) => {
  try {
    const result = await callAI('/api/learning/path', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRole: req.body.targetRole, currentSkills: req.body.currentSkills || [], experienceLevel: req.body.experienceLevel || 'Beginner' })
    });
    const saved = await LearningPath.create({ tenantId: req.tenantId, user: req.user._id, targetRole: req.body.targetRole, currentSkills: req.body.currentSkills || [], path: result });
    res.status(201).json({ path: saved });
  } catch (error) { next(error); }
});

router.post('/learning/quiz', async (req, res, next) => {
  try {
    const quiz = await callAI('/api/learning/quiz', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: req.body.topic, difficulty: req.body.difficulty || 'Beginner' })
    });
    res.json({ quiz });
  } catch (error) { next(error); }
});

router.post('/chat', async (req, res, next) => {
  try {
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ message: 'Type a message first.' });
    const companyPolicies = await PolicyDocument.find({ tenantId: req.tenantId }).select('title content -_id');
    const answer = await callAI('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, companyPolicies }) });
    let conversation = await Conversation.findOne({ tenantId: req.tenantId, user: req.user._id }).sort({ updatedAt: -1 });
    if (!conversation) conversation = new Conversation({ tenantId: req.tenantId, user: req.user._id, messages: [] });
    conversation.messages.push({ role: 'user', content: message }, { role: 'assistant', content: answer.answer });
    conversation.messages = conversation.messages.slice(-40);
    await conversation.save();
    res.json(answer);
  } catch (error) { next(error); }
});

router.get('/analytics/people', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const [departments, skills, headcount] = await Promise.all([
      Employee.aggregate([{ $match: { tenantId, status: 'Active' } }, { $group: { _id: '$department', value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
      Employee.aggregate([{ $match: { tenantId } }, { $unwind: '$skills' }, { $group: { _id: '$skills', value: { $sum: 1 } } }, { $sort: { value: -1 } }, { $limit: 8 }]),
      Employee.countDocuments({ tenantId, status: 'Active' })
    ]);
    res.json({ departments, topSkills: skills, headcount });
  } catch (error) { next(error); }
});

router.get('/workflows', async (req, res, next) => {
  try { res.json({ workflows: await Workflow.find({ tenantId: req.tenantId }).sort({ createdAt: -1 }).limit(100) }); }
  catch (error) { next(error); }
});

router.post('/workflows', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const { title, type, description, dueDate, owner, status } = req.body;
    const workflow = await Workflow.create({ tenantId: req.tenantId, title, type, description, dueDate, owner, status, createdBy: req.user._id });
    res.status(201).json({ workflow });
  } catch (error) { next(error); }
});

router.patch('/workflows/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    if (!['Pending', 'In progress', 'Completed'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid workflow status.' });
    const workflow = await Workflow.findOneAndUpdate({ _id: req.params.id, tenantId: req.tenantId }, { status: req.body.status }, { new: true });
    if (!workflow) return res.status(404).json({ message: 'Workflow not found in your company workspace.' });
    res.json({ workflow });
  } catch (error) { next(error); }
});

router.post('/workflows/interview-assist', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const suggestion = await callAI('/api/workflows/interview-assist', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req.body)
    });
    res.json({ suggestion });
  } catch (error) { next(error); }
});

router.get('/policies', async (req, res, next) => {
  try {
    const documents = await PolicyDocument.find({ tenantId: req.tenantId }).select('title createdAt uploadedBy').sort({ createdAt: -1 });
    res.json({
      policies: [
        { title: 'Annual Leave', description: 'Sample guidance only. Replace with your own approved company policy.' },
        { title: 'Sick Leave', description: 'Sample guidance only. Replace with your own approved company policy.' },
        { title: 'Remote Work', description: 'Sample guidance only. Replace with your own approved company policy.' },
        { title: 'Code of Conduct', description: 'Sample guidance only. Replace with your own approved company policy.' }
      ],
      documents
    });
  } catch (error) { next(error); }
});

router.post('/policies/documents', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    if (title.length < 2 || content.length < 20) return res.status(400).json({ message: 'Enter a title and policy text of at least 20 characters.' });
    if (content.length > 100000) return res.status(413).json({ message: 'Policy text must be 100,000 characters or fewer.' });
    const document = await PolicyDocument.create({ tenantId: req.tenantId, title, content, uploadedBy: req.user._id });
    res.status(201).json({ document: { id: document._id, title: document.title, createdAt: document.createdAt } });
  } catch (error) { next(error); }
});

router.delete('/policies/documents/:id', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const document = await PolicyDocument.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    if (!document) return res.status(404).json({ message: 'Policy document not found in your company workspace.' });
    res.json({ message: 'Company policy document deleted.' });
  } catch (error) { next(error); }
});

module.exports = router;
