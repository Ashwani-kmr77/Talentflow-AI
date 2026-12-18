import { useEffect, useState } from 'react';
import { Building2, Copy, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CompanyWorkspace() {
  const { user } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadCompany = async () => {
    try {
      const { data } = await api.get('/company/me');
      setCompany(data.company);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load company workspace.');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadCompany(); }, []);

  const copyCode = async () => {
    if (!company?.inviteCode) return;
    await navigator.clipboard.writeText(company.inviteCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const rotateCode = async () => {
    if (!window.confirm('Generate a new invite code? The existing code will stop working.')) return;
    setBusy(true);
    try {
      const { data } = await api.post('/company/invite-code/rotate');
      setCompany(current => ({ ...current, inviteCode: data.company.inviteCode }));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not rotate the invite code.');
    } finally { setBusy(false); }
  };

  if (loading) return <div className="screen-loader">Loading company workspace…</div>;

  return (
    <div className="page-content company-page">
      <div className="page-heading">
        <div><div className="eyebrow">WORKSPACE SETTINGS</div><h1>Company workspace</h1><p className="muted">Manage your company identity and invite your HR teammates.</p></div>
      </div>
      {error && <div className="form-error">{error}</div>}
      {company && <>
        <section className="company-overview panel">
          <div className="company-logo"><Building2 size={25}/></div>
          <div><div className="eyebrow">YOUR COMPANY</div><h2>{company.name}</h2><p className="muted">Workspace URL identifier: {company.slug}</p></div>
          <span className="status-pill pill-green">{company.status}</span>
        </section>
        <section className="panel invite-panel">
          <div className="panel-heading"><div><div className="eyebrow">HR TEAM ACCESS</div><h3>Invite HR teammates</h3></div><Users size={20}/></div>
          {user?.role === 'admin' ? <>
            <p className="muted invite-copy">Share this code with an HR colleague. They can register with their own email and password and join this company workspace. They will only see this company's HR data.</p>
            <div className="invite-code-row"><code>{company.inviteCode}</code><button className="button-secondary" type="button" onClick={copyCode}><Copy size={15}/>{copied ? 'Copied' : 'Copy code'}</button></div>
            <button className="button-secondary rotate-code" type="button" onClick={rotateCode} disabled={busy}><RefreshCw size={14}/>{busy ? 'Generating…' : 'Generate a new invite code'}</button>
            <small className="muted">Generating a new code immediately invalidates the previous code. Only share it with trusted employees.</small>
          </> : <p className="muted invite-copy">You are a member of this company workspace. Ask your company admin to share its invite code with additional HR teammates.</p>}
        </section>
        <section className="company-security-note"><ShieldCheck size={19}/><div><b>Company data isolation is enabled</b><p>Jobs, candidates, employees, leave requests, learning records and workflows are filtered by your authenticated company workspace on the server. The company ID is taken from your signed-in account, not from a browser request.</p></div></section>
      </>}
    </div>
  );
}
