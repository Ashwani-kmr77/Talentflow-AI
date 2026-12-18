import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, KeyRound, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === 'admin' ? '/company' : '/'} replace />;

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') {
        await login(email, password);
        navigate('/');
      } else {
        const details = { name, email, password };
        if (mode === 'create') details.companyName = companyName;
        if (mode === 'join') details.inviteCode = inviteCode;
        const result = await register(details);
        navigate(result.workspaceCreated ? '/company' : '/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const isLogin = mode === 'login';
  const isCreate = mode === 'create';

  return (
    <main className="login-page">
      <div className="login-visual">
        <div className="login-brand"><div className="brand-mark"><Sparkles/></div><b>TalentFlow <span>AI</span></b></div>
        <div className="login-visual-copy">
          <div className="eyebrow"><Sparkles size={14}/> PEOPLE, POWERED BY INTELLIGENCE</div>
          <h1>Build teams that<br/><em>move business</em><br/>forward.</h1>
          <p>One connected workspace for smarter hiring, continuous learning, and better people operations.</p>
          <div className="login-metrics"><div><b>01</b><span>Hire with clarity</span></div><div><b>02</b><span>Grow with purpose</span></div><div><b>03</b><span>Work seamlessly</span></div></div>
        </div>
        <div className="login-visual-footer"><ShieldCheck size={15}/> Secure, company-isolated workspaces</div>
      </div>

      <div className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <div className="mobile-login-brand"><Sparkles/> TalentFlow <span>AI</span></div>
          <div className="eyebrow">{isLogin ? 'WELCOME BACK' : isCreate ? 'CREATE YOUR COMPANY SPACE' : 'JOIN YOUR COMPANY SPACE'}</div>
          <h2>{isLogin ? 'Sign in to your workspace' : isCreate ? 'Create a company workspace' : 'Join an existing workspace'}</h2>
          <p className="muted">{isLogin ? 'Your company data is private to your workspace.' : isCreate ? 'Register your company. You will become its workspace admin.' : 'Enter the invite code shared by your company admin.'}</p>

          {!isLogin && <label>Your full name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ashwani Kumar" autoComplete="name" required/></label>}
          {isCreate && <label>Company name<input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="e.g. Acme Technologies" required/></label>}
          {mode === 'join' && <label>Company invite code<input value={inviteCode} onChange={e => setInviteCode(e.target.value.toUpperCase())} placeholder="e.g. TF-A1B2C3D4" required/></label>}
          <label>Work email<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required/></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={isLogin ? 'Your password' : 'At least 8 characters'} autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={isLogin ? undefined : 8} required/></label>

          {error && <div className="form-error">{error}</div>}
          <button className="button-primary full" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : isCreate ? 'Create workspace' : 'Join workspace'} <ArrowRight size={17}/></button>

          <div className="auth-mode-links">
            {isLogin ? (
              <>
                <button type="button" onClick={() => changeMode('create')}><Building2 size={14}/> Create a company workspace</button>
                <button type="button" onClick={() => changeMode('join')}><Users size={14}/> Join with company invite code</button>
              </>
            ) : (
              <button type="button" onClick={() => changeMode('login')}><KeyRound size={14}/> Already registered? Sign in</button>
            )}
          </div>

          {isLogin && <div className="demo-login"><b>Demo workspace</b><span>admin@talentflow.demo · ChangeMe123!</span></div>}
          <small className="muted login-note">Each company has its own isolated candidates, jobs, employees and HR records.</small>
        </form>
      </div>
    </main>
  );
}
