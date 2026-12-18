const express = require('express');
const multer = require('multer');
const { requireAuth, allowRoles } = require('../middleware/auth');
const { callAI } = require('../services/aiClient');
const { User, Job, Candidate, Employee, Leave, LearningPath, Conversation, Workflow } = require('../models');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_req, file, cb) => {
  const valid = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
  cb(valid ? null : new Error('Only PDF resumes are supported.'), valid);
} });
router.use(requireAuth);

router.get('/dashboard/summary', async (_req, res, next) => {
  try {
    const [jobs, candidates, employees, interviews, learning, recent, statusCounts] = await Promise.all([
      Job.countDocuments({ status: 'Open' }), Candidate.countDocuments(), Employee.countDocuments({ status: 'Active' }),
      Candidate.countDocuments({ status: 'Interview' }), LearningPath.countDocuments(),
      Candidate.find().sort({ createdAt: -1 }).limit(6).select('name headline status matchScore createdAt job').populate('job', 'title'),
      Candidate.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    const pipeline = ['New', 'Reviewing', 'Shortlisted', 'Interview', 'Offer', 'Hired'].map(status => ({ status, count: statusCounts.find(x => x._id === status)?.count || 0 }));
    res.json({ metrics: { openJobs: jobs, candidates, employees, interviews, learningPaths: learning }, pipeline, recentCandidates: recent });
  } catch (error) { next(error); }
});

router.get('/jobs', async (_req, res, next) => { try { res.json({ jobs: await Job.find().sort({ createdAt: -1 }) }); } catch (e) { next(e); } });
router.post('/jobs', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const { title, department, location, employmentType, description, requiredSkills, minExperience } = req.body;
    if (!title) return res.status(400).json({ message: 'Job title is required.' });
    const skills = Array.isArray(requiredSkills) ? requiredSkills : String(requiredSkills || '').split(',').map(s => s.trim()).filter(Boolean);
    const job = await Job.create({ title, department, location, employmentType, description, requiredSkills: skills, minExperience: Number(minExperience || 0), createdBy: req.user._id });
    res.status(201).json({ job });
  } catch (e) { next(e); }
});

router.get('/candidates', async (_req, res, next) => {
  try { res.json({ candidates: await Candidate.find().sort({ createdAt: -1 }).limit(100).populate('job', 'title department') }); }
  catch (e) { next(e); }
});
router.post('/candidates/upload', allowRoles('admin', 'hr'), upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF resume to upload.' });
    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: 'application/pdf' }), req.file.originalname);
    const parsed = await callAI('/api/resume/parse', { method: 'POST', body: form });
    let match = null;
    if (req.body.jobId) {
      const job = await Job.findById(req.body.jobId);
      if (job) match = await callAI('/api/matching/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidate: parsed.candidate, job: { title: job.title, requiredSkills: job.requiredSkills, minExperience: job.minExperience } }) });
    }
    const candidate = await Candidate.create({
      name: parsed.candidate.name || req.body.name || 'Candidate', email: parsed.candidate.email || '', phone: parsed.candidate.phone || '',
      headline: parsed.candidate.headline || '', skills: parsed.candidate.skills || [], experienceYears: parsed.candidate.experienceYears || 0,
      education: parsed.candidate.education || '', summary: parsed.candidate.summary || '', resumeText: parsed.extractedText || '',
      resumeFileName: req.file.originalname, job: req.body.jobId || null, matchScore: match?.score ?? null, matchExplanation: match?.explanation || ''
    });
    res.status(201).json({ candidate, extractionNotes: parsed.notes || [] });
  } catch (e) { next(e); }
});
router.patch('/candidates/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => {
  try {
    const allowed = ['New', 'Reviewing', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid candidate status.' });
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, { status: req.body.status, reviewerNotes: req.body.reviewerNotes || '' }, { new: true }).populate('job', 'title');
    if (!candidate) return res.status(404).json({ message: 'Candidate not found.' });
    res.json({ candidate });
  } catch (e) { next(e); }
});

router.get('/employees', async (_req, res, next) => { try { res.json({ employees: await Employee.find().sort({ name: 1 }).limit(500) }); } catch (e) { next(e); } });
router.post('/employees', allowRoles('admin', 'hr'), async (req, res, next) => {
  try { const employee = await Employee.create(req.body); res.status(201).json({ employee }); } catch (e) { next(e); }
});

router.get('/leaves', async (req, res, next) => {
  try { const filter = ['admin', 'hr'].includes(req.user.role) ? {} : { employee: req.user._id }; res.json({ leaves: await Leave.find(filter).sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.post('/leaves', async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) return res.status(400).json({ message: 'Provide a valid start and end date.' });
    const leave = await Leave.create({ employee: req.user._id, employeeName: req.user.name, type, startDate, endDate, reason });
    res.status(201).json({ leave });
  } catch (e) { next(e); }
});
router.patch('/leaves/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => {
  try { if (!['Approved', 'Declined'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid leave status.' }); const leave = await Leave.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }); if (!leave) return res.status(404).json({ message: 'Leave request not found.' }); res.json({ leave }); }
  catch (e) { next(e); }
});

router.get('/learning/paths', async (req, res, next) => { try { const paths = await LearningPath.find({ $or: [{ user: req.user._id }, { user: null }] }).sort({ createdAt: -1 }).limit(20); res.json({ paths }); } catch (e) { next(e); } });
router.post('/learning/path', async (req, res, next) => {
  try {
    const result = await callAI('/api/learning/path', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ targetRole: req.body.targetRole, currentSkills: req.body.currentSkills || [], experienceLevel: req.body.experienceLevel || 'Beginner' }) });
    const saved = await LearningPath.create({ user: req.user._id, targetRole: req.body.targetRole, currentSkills: req.body.currentSkills || [], path: result });
    res.status(201).json({ path: saved });
  } catch (e) { next(e); }
});
router.post('/learning/quiz', async (req, res, next) => { try { const quiz = await callAI('/api/learning/quiz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: req.body.topic, difficulty: req.body.difficulty || 'Beginner' }) }); res.json({ quiz }); } catch (e) { next(e); } });

router.post('/chat', async (req, res, next) => {
  try {
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ message: 'Type a message first.' });
    const answer = await callAI('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
    let conversation = await Conversation.findOne({ user: req.user._id }).sort({ updatedAt: -1 });
    if (!conversation) conversation = new Conversation({ user: req.user._id, messages: [] });
    conversation.messages.push({ role: 'user', content: message }, { role: 'assistant', content: answer.answer });
    conversation.messages = conversation.messages.slice(-40);
    await conversation.save();
    res.json(answer);
  } catch (e) { next(e); }
});

router.get('/analytics/people', allowRoles('admin', 'hr'), async (_req, res, next) => {
  try {
    const [departments, skills, headcount] = await Promise.all([
      Employee.aggregate([{ $match: { status: 'Active' } }, { $group: { _id: '$department', value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
      Employee.aggregate([{ $unwind: '$skills' }, { $group: { _id: '$skills', value: { $sum: 1 } } }, { $sort: { value: -1 } }, { $limit: 8 }]),
      Employee.countDocuments({ status: 'Active' })
    ]);
    res.json({ departments, topSkills: skills, headcount });
  } catch (e) { next(e); }
});

router.get('/workflows', async (_req, res, next) => { try { res.json({ workflows: await Workflow.find().sort({ createdAt: -1 }).limit(100) }); } catch (e) { next(e); } });
router.post('/workflows', allowRoles('admin', 'hr'), async (req, res, next) => { try { const workflow = await Workflow.create({ ...req.body, createdBy: req.user._id }); res.status(201).json({ workflow }); } catch (e) { next(e); } });
router.patch('/workflows/:id/status', allowRoles('admin', 'hr'), async (req, res, next) => { try { const workflow = await Workflow.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }); if (!workflow) return res.status(404).json({ message: 'Workflow not found.' }); res.json({ workflow }); } catch (e) { next(e); } });
router.post('/workflows/interview-assist', allowRoles('admin', 'hr'), async (req, res, next) => { try { const suggestion = await callAI('/api/workflows/interview-assist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req.body) }); res.json({ suggestion }); } catch (e) { next(e); } });

router.get('/policies', (_req, res) => res.json({ policies: [
  { title: 'Annual Leave', description: 'Submit planned annual leave requests in advance. Requests remain pending until reviewed by HR.' },
  { title: 'Sick Leave', description: 'Notify your manager as early as practical when you are unwell. HR may request supporting documentation according to company policy.' },
  { title: 'Remote Work', description: 'Remote work arrangements should be agreed with your manager and follow team security requirements.' },
  { title: 'Code of Conduct', description: 'Treat colleagues respectfully, protect confidential information, and report workplace concerns through approved channels.' }
] }));

module.exports = router;
