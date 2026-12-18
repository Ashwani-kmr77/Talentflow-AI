import { useEffect, useState } from 'react';
import { BookOpen, FileText, Search, ShieldCheck, Sparkles, Trash2, Upload } from 'lucide-react';
import api from '../services/api';

const starterPolicies = [
  { title: 'Leave and Time Off', file: 'leave-policy.md', desc: 'Sample guidance. Replace it with your company-approved leave policy.' },
  { title: 'Remote Work', file: 'remote-work-policy.md', desc: 'Sample guidance. Replace it with your company-approved remote-work policy.' },
  { title: 'Code of Conduct', file: 'code-of-conduct.md', desc: 'Sample guidance. Replace it with your company-approved conduct policy.' }
];

export default function Policies() {
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadDocuments = async () => {
    try {
      const { data } = await api.get('/policies');
      setDocuments(data.documents || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load company policy documents.');
    }
  };

  useEffect(() => { loadDocuments(); }, []);

  const uploadPolicy = async (event) => {
    event.preventDefault();
    if (!title.trim() || content.trim().length < 20) {
      setError('Enter a policy title and at least 20 characters of policy text.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    try {
      await api.post('/policies/documents', { title: title.trim(), content: content.trim() });
      setTitle(''); setContent('');
      setNotice('Company policy saved. The AI assistant will now retrieve from your company documents.');
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the policy document.');
    } finally { setBusy(false); }
  };

  const deletePolicy = async (id) => {
    if (!window.confirm('Delete this company policy document?')) return;
    try {
      await api.delete(`/policies/documents/${id}`);
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the policy document.');
    }
  };

  const filtered = documents.filter(d => (d.title || '').toLowerCase().includes(query.toLowerCase()));

  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow">EMPLOYEE EXPERIENCE · TENANT-AWARE RAG</div><h1>HR knowledge base</h1><p className="muted">Store company policies privately and let the AI assistant answer from your workspace documents.</p></div><div className="heading-icon"><BookOpen/></div></div>
    <section className="policy-assistant-banner"><div className="policy-ai-icon"><Sparkles size={24}/></div><div><span className="eyebrow">TALENTFLOW AI ASSISTANT</span><h2>Answers grounded in your company knowledge.</h2><p>When you add company policies, retrieval uses only documents belonging to your authenticated workspace. If you have not added any, the assistant uses generic demo policies.</p></div><div className="policy-shield"><ShieldCheck size={32}/><small>Tenant-aware<br/>retrieval</small></div></section>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">COMPANY DOCUMENTS</div><h3>Upload a policy as text</h3></div><Upload size={18}/></div>
      <form className="policy-upload-form" onSubmit={uploadPolicy}>
        <label>Policy title<input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Acme Annual Leave Policy" required maxLength={120}/></label>
        <label>Policy content<textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Paste the approved company policy text here…" rows={7} required maxLength={100000}/></label>
        {error && <div className="form-error">{error}</div>}
        {notice && <div className="notice notice-info">{notice}</div>}
        <button className="button-primary" disabled={busy || content.trim().length < 20}><Upload size={15}/>{busy ? 'Saving…' : 'Save company policy'}</button>
      </form>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">REFERENCE LIBRARY</div><h3>Your workspace policy documents</h3></div><div className="table-search"><Search size={15}/><input placeholder="Search company documents" value={query} onChange={e => setQuery(e.target.value)}/></div></div>
      {filtered.length ? <div className="document-grid">{filtered.map(d => <article className="document-card" key={d._id}><div className="doc-icon"><FileText size={20}/></div><b>{d.title}</b><p>Private to this company workspace. Used as retrieval context for the HR assistant.</p><small>{new Date(d.createdAt).toLocaleDateString()}</small><button className="policy-delete" type="button" onClick={() => deletePolicy(d._id)}><Trash2 size={14}/> Delete</button></article>)}</div> : <p className="muted">No company policy documents added yet.</p>}
    </section>

    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">DEMO POLICY PACK</div><h3>Generic starter references</h3></div></div>
      <div className="document-grid">{starterPolicies.map(d => <article className="document-card" key={d.file}><div className="doc-icon"><FileText size={20}/></div><b>{d.title}</b><p>{d.desc}</p><small>{d.file} · Shared generic sample</small></article>)}</div>
    </section>
  </div>;
}
