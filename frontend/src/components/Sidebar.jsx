import { NavLink } from 'react-router-dom';
import { Activity, BookOpenCheck, BriefcaseBusiness, Building2, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Network, Settings, Sparkles, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const nav = [
  { label: 'Workspace', items: [{ to: '/', label: 'Overview', icon: LayoutDashboard }, { to: '/recruitment', label: 'Recruitment', icon: BriefcaseBusiness }, { to: '/learning', label: 'Learning', icon: BookOpenCheck }, { to: '/people', label: 'People analytics', icon: ChartNoAxesCombined }] },
  { label: 'People operations', items: [{ to: '/employee-hub', label: 'Employee hub', icon: Users }, { to: '/workflows', label: 'Workflows', icon: Network }, { to: '/policies', label: 'HR knowledge base', icon: ClipboardList }] }
];
export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  return <><div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose}/><aside className={`sidebar ${open ? 'open' : ''}`}>
    <div className="brand"><div className="brand-mark"><Sparkles size={22}/></div><div><strong>TalentFlow <span>AI</span></strong><small>HIRE · LEARN · GROW</small></div><button className="icon-button mobile-close" onClick={onClose}><X size={18}/></button></div>
    <div className="workspace-switch"><div className="workspace-avatar">N</div><div><b>Northstar Labs</b><small>People workspace</small></div><ChevronDown size={15}/></div>
    {nav.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(item => <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={onClose} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><item.icon size={18}/><span>{item.label}</span></NavLink>)}</div>)}
    <div className="sidebar-spacer"/><div className="sidebar-help"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore the TalentFlow quick-start guide.</p><a href="https://ai.google.dev/gemini-api/docs/get-started" target="_blank" rel="noreferrer">View guide <span>↗</span></a></div>
    <div className="sidebar-user"><div className="avatar avatar-indigo">{(user?.name || 'A').slice(0,1).toUpperCase()}</div><div className="sidebar-user-meta"><b>{user?.name || 'HR Admin'}</b><small>{user?.role || 'HR Team'}</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
  </aside></>;
}
