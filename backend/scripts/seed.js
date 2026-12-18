const bcrypt = require('bcryptjs');
const { Company, User, Job, Candidate, Employee, Workflow } = require('../src/models');

async function seedDatabase() {
  const company = await Company.findOne({ slug: 'northstar-labs' });
  if (!company) throw new Error('Default Northstar Labs workspace was not initialized.');

  let admin = await User.findOne({ email: 'admin@talentflow.demo' });
  if (!admin) {
    admin = await User.create({
      name: 'Alex Morgan',
      email: 'admin@talentflow.demo',
      passwordHash: await bcrypt.hash('ChangeMe123!', 12),
      role: 'admin',
      tenantId: company._id,
      department: 'People Operations'
    });
    console.log('Created demo admin: admin@talentflow.demo / ChangeMe123!');
  } else if (!admin.tenantId) {
    admin.tenantId = company._id;
    await admin.save();
  }
  if (!company.createdBy) {
    company.createdBy = admin._id;
    await company.save();
  }

  if (await Job.countDocuments({ tenantId: company._id }) === 0) {
    const jobs = await Job.insertMany([
      { tenantId: company._id, title: 'Frontend Engineer', department: 'Engineering', location: 'Noida · Hybrid', employmentType: 'Full-time', description: 'Build accessible product experiences with React.', requiredSkills: ['React', 'JavaScript', 'CSS', 'REST APIs'], minExperience: 1, createdBy: admin._id },
      { tenantId: company._id, title: 'Data Scientist', department: 'Data & AI', location: 'Bengaluru · Hybrid', employmentType: 'Full-time', description: 'Build and evaluate data products and ML models.', requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Statistics'], minExperience: 2, createdBy: admin._id },
      { tenantId: company._id, title: 'Talent Acquisition Partner', department: 'People', location: 'Remote · India', employmentType: 'Full-time', description: 'Partner with hiring teams and improve candidate experience.', requiredSkills: ['Recruitment', 'Stakeholder Management', 'Communication'], minExperience: 3, createdBy: admin._id }
    ]);
    await Candidate.insertMany([
      { tenantId: company._id, name: 'Sneha Patel', email: 'sneha@example.demo', headline: 'Frontend Developer', skills: ['React', 'JavaScript', 'CSS', 'REST APIs'], experienceYears: 2, summary: 'Frontend engineer focused on accessible dashboards.', job: jobs[0]._id, matchScore: 88, matchExplanation: 'Strong overlap with the core frontend skills.', status: 'Interview' },
      { tenantId: company._id, name: 'Rahul Kumar', email: 'rahul@example.demo', headline: 'Data Scientist', skills: ['Python', 'SQL', 'Machine Learning', 'Pandas'], experienceYears: 3, summary: 'Applied ML and analytics experience.', job: jobs[1]._id, matchScore: 91, matchExplanation: 'Matches the required Python, SQL, and ML skills.', status: 'Shortlisted' },
      { tenantId: company._id, name: 'Ankit Sharma', email: 'ankit@example.demo', headline: 'Backend Developer', skills: ['Node.js', 'Express', 'MongoDB', 'REST APIs'], experienceYears: 2, summary: 'Backend developer with API and database experience.', job: jobs[0]._id, matchScore: 62, matchExplanation: 'Some transferable API skills; React needs verification.', status: 'Reviewing' },
      { tenantId: company._id, name: 'Priya Rajput', email: 'priya@example.demo', headline: 'ML Engineer', skills: ['Python', 'Scikit-learn', 'Statistics', 'SQL'], experienceYears: 2, summary: 'Builds data pipelines and ML prototypes.', job: jobs[1]._id, matchScore: 84, matchExplanation: 'Strong foundation in Python and applied ML.', status: 'Shortlisted' },
      { tenantId: company._id, name: 'Vikash Mishra', email: 'vikash@example.demo', headline: 'Full Stack Developer', skills: ['React', 'Node.js', 'JavaScript'], experienceYears: 1, summary: 'Early-career full-stack developer.', job: jobs[0]._id, matchScore: 74, matchExplanation: 'Good React and JavaScript foundation.', status: 'New' }
    ]);
  }

  if (await Employee.countDocuments({ tenantId: company._id }) === 0) {
    await Employee.insertMany([
      { tenantId: company._id, name: 'Aarav Mehta', email: 'aarav@example.demo', role: 'Engineering Manager', department: 'Engineering', skills: ['React', 'Node.js', 'System Design'] },
      { tenantId: company._id, name: 'Diya Singh', email: 'diya@example.demo', role: 'Product Designer', department: 'Product', skills: ['Figma', 'Research', 'Design Systems'] },
      { tenantId: company._id, name: 'Kabir Verma', email: 'kabir@example.demo', role: 'Data Analyst', department: 'Data & AI', skills: ['Python', 'SQL', 'Power BI'] },
      { tenantId: company._id, name: 'Meera Iyer', email: 'meera@example.demo', role: 'HR Business Partner', department: 'People', skills: ['Recruitment', 'Communication', 'Analytics'] },
      { tenantId: company._id, name: 'Rohan Das', email: 'rohan@example.demo', role: 'Sales Lead', department: 'Sales', skills: ['Negotiation', 'CRM', 'Communication'] },
      { tenantId: company._id, name: 'Ananya Rao', email: 'ananya@example.demo', role: 'Backend Engineer', department: 'Engineering', skills: ['Python', 'MongoDB', 'APIs'] }
    ]);
  }

  if (await Workflow.countDocuments({ tenantId: company._id }) === 0) {
    await Workflow.insertMany([
      { tenantId: company._id, title: 'Schedule final-round interviews', type: 'Interview', description: 'Coordinate panel availability for shortlisted candidates.', owner: 'Talent Team', status: 'In progress', createdBy: admin._id },
      { tenantId: company._id, title: 'Prepare new-joiner checklist', type: 'Onboarding', description: 'Ensure laptop, access, and orientation are ready.', owner: 'People Operations', status: 'Pending', createdBy: admin._id },
      { tenantId: company._id, title: 'Send interview feedback reminders', type: 'Notification', description: 'Remind interviewers to submit structured feedback.', owner: 'Talent Team', status: 'Completed', createdBy: admin._id }
    ]);
  }
}

module.exports = { seedDatabase };
