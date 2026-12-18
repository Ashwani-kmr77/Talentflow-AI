import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ChatWidget from './components/ChatWidget';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Recruitment from './pages/Recruitment';
import Learning from './pages/Learning';
import People from './pages/People';
import EmployeeHub from './pages/EmployeeHub';
import Workflows from './pages/Workflows';
import Policies from './pages/Policies';
import CompanyWorkspace from './pages/CompanyWorkspace';
function Shell(){const [menu,setMenu]=useState(false);return <div className="app-shell"><Sidebar open={menu} onClose={()=>setMenu(false)}/><div className="main-area"><Topbar onMenu={()=>setMenu(true)}/><Routes><Route path="/" element={<Dashboard/>}/><Route path="/recruitment" element={<Recruitment/>}/><Route path="/learning" element={<Learning/>}/><Route path="/people" element={<People/>}/><Route path="/employee-hub" element={<EmployeeHub/>}/><Route path="/workflows" element={<Workflows/>}/><Route path="/policies" element={<Policies/>}/><Route path="/company" element={<CompanyWorkspace/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></div>{location.pathname!=='/policies'&&<ChatWidget/>}</div>}
export default function App(){return <BrowserRouter><AuthProvider><Routes><Route path="/login" element={<Login/>}/><Route path="*" element={<ProtectedRoute><Shell/></ProtectedRoute>}/></Routes></AuthProvider></BrowserRouter>}
