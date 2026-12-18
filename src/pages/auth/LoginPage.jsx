import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { usePlacement } from '../../context/PlacementContext';
import { MitaoeLogo } from '../../components/common/MitaoeBranding';
import { normalizeRole } from '../../types/auth.types';
import { GraduationCap, Building2, Briefcase, ArrowRight, ArrowLeft, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
export const LoginPage = ({ initialPortal }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { loginWithPortal, settings } = usePlacement();
    // Determine active portal tab based on prop or route path
    const getPortalFromPath = () => {
        if (initialPortal)
            return initialPortal;
        if (location.pathname.includes('/student'))
            return 'student';
        if (location.pathname.includes('/crpc'))
            return 'crpc';
        if (location.pathname.includes('/company'))
            return 'company';
        return 'student';
    };
    const [activePortal, setActivePortal] = useState(getPortalFromPath());
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState(null);
    // Sync tab with URL changes
    useEffect(() => {
        const portal = getPortalFromPath();
        setActivePortal(portal);
        setError(null);
    }, [location.pathname, initialPortal]);
    const handlePortalSwitch = (portal) => {
        setActivePortal(portal);
        setError(null);
        setIdentifier('');
        setPassword('');
        navigate(`/login/${portal}`);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        const trimmedId = identifier.trim();
        if (!trimmedId) {
            if (activePortal === 'student')
                setError('Please enter your Student Email or PRN');
            else if (activePortal === 'crpc')
                setError('Please enter your Institutional Email');
            else
                setError('Please enter your Work Email');
            return;
        }
        if (!password.trim() || password.length < 4) {
            setError('Please enter a valid password (minimum 4 characters)');
            return;
        }
        try {
            // Authenticate through unified portal service
            const portalKey = activePortal === 'student' ? 'STUDENT' : activePortal === 'crpc' ? 'CRPC' : 'COMPANY';
            const authenticatedUser = await loginWithPortal(portalKey, trimmedId, password);
            if (!authenticatedUser) return;
            // Direct user to their authorized internal workspace
            const role = normalizeRole(authenticatedUser.role);
            switch (role) {
                case 'STUDENT':
                    navigate('/student/dashboard');
                    break;
                case 'CRPC_COORDINATOR':
                    navigate('/crpc/dashboard');
                    break;
                case 'DEPARTMENT_COORDINATOR':
                    navigate('/coordinator/dashboard');
                    break;
                case 'COMPANY_RECRUITER':
                    navigate('/company/dashboard');
                    break;
                default:
                    navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Authentication failed. Please verify your credentials.');
        }
    };
    return (<div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between pb-4 border-b border-slate-200">
        <MitaoeLogo />
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#3974C6] transition-colors">
          <ArrowLeft className="w-3.5 h-3.5"/>
          <span>Home</span>
        </Link>
      </header>

      {/* Main Authentication Area */}
      <main className="max-w-md w-full mx-auto my-6 sm:my-10">
        {/* Title & Badge */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Placement Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Choose your institutional role below to access your dedicated workspace.
          </p>
        </div>

        {/* 3-Option Segmented Pill Selector */}
        <div className="bg-slate-200/80 p-1 rounded-2xl flex items-center justify-between gap-1 mb-6 shadow-inner">
          <button type="button" onClick={() => handlePortalSwitch('student')} className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${activePortal === 'student'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'}`}>
            <GraduationCap className="w-4 h-4 text-[#3974C6]"/>
            <span>Student</span>
          </button>

          <button type="button" onClick={() => handlePortalSwitch('crpc')} className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${activePortal === 'crpc'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'}`}>
            <Building2 className="w-4 h-4 text-teal-700"/>
            <span>CRPC</span>
          </button>

          <button type="button" onClick={() => handlePortalSwitch('company')} className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${activePortal === 'company'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'}`}>
            <Briefcase className="w-4 h-4 text-emerald-700"/>
            <span>Company</span>
          </button>
        </div>

        {/* Dynamic Card for Active Portal */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
          {/* Portal Header */}
          <div className="p-6 sm:p-7 border-b border-slate-100 flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${activePortal === 'student'
            ? 'bg-blue-50 text-[#3974C6]'
            : activePortal === 'crpc'
                ? 'bg-teal-50 text-teal-700'
                : 'bg-emerald-50 text-emerald-700'}`}>
              {activePortal === 'student' && <GraduationCap className="w-6 h-6"/>}
              {activePortal === 'crpc' && <Building2 className="w-6 h-6"/>}
              {activePortal === 'company' && <Briefcase className="w-6 h-6"/>}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activePortal === 'student' && 'Student Portal Access'}
                {activePortal === 'crpc' && 'CRPC Governance Portal'}
                {activePortal === 'company' && 'Corporate Recruitment Workspace'}
              </h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {activePortal === 'student' &&
            'Sign in to access campus placement drives, track applications, and view offers.'}
                {activePortal === 'crpc' &&
            'Unified institutional gateway for Super Admin, Placement Officers, and Coordinators.'}
                {activePortal === 'company' &&
            'Corporate portal for Company Recruiters and Technical Interviewers.'}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
            {error && (<div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600"/>
                <span>{error}</span>
              </div>)}

            {/* Identifier input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {activePortal === 'student'
            ? 'Student Email / PRN'
            : activePortal === 'crpc'
                ? 'Institutional Email'
                : 'Work Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
                <input type="text" required value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder={activePortal === 'student'
            ? 'e.g. student@mitaoe.ac.in or 2022BTECS001'
            : activePortal === 'crpc'
                ? 'e.g. dean.crpc@mitaoe.ac.in or officer@mitaoe.ac.in'
                : 'e.g. devika.sen@google.com'} className="w-full text-xs pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300 transition-all"/>
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-[11px] font-semibold text-[#3974C6] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
                <input type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your security password" className="w-full text-xs pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300 transition-all"/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                  {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="w-4 h-4 rounded-md border-slate-300 text-[#3974C6] focus:ring-blue-300"/>
                <span>Remember me on this device</span>
              </label>
            </div>

            {/* Submit Button */}
            <button type="submit" className={`w-full py-3 px-4 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 ${activePortal === 'student'
            ? 'bg-[#17365D] hover:bg-[#0f2440]'
            : activePortal === 'crpc'
                ? 'bg-[#17365D] hover:bg-[#0f2440]'
                : 'bg-[#17365D] hover:bg-[#0f2440]'}`}>
              <span>
                {activePortal === 'student' && 'Sign In to Student Portal'}
                {activePortal === 'crpc' && 'Sign In to CRPC Directorate Portal'}
                {activePortal === 'company' && 'Sign In to Company Partner Portal'}
              </span>
              <ArrowRight className="w-3.5 h-3.5"/>
            </button>
          </form>

          {/* Card Footer Link / Institutional Notice */}
          <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 text-xs text-slate-600">
            {activePortal === 'student' && (<div className="flex items-center justify-between">
                <span>New Student?</span>
                <Link to="/register/student" className="font-bold text-[#3974C6] hover:underline">
                  Register Student Profile →
                </Link>
              </div>)}
            {activePortal === 'crpc' && (<p className="text-[11px] text-slate-500 leading-relaxed">
                Institutional personnel accounts are managed and provisioned by the MITAOE CRPC Directorate. Contact the Placement Cell for credential inquiries.
              </p>)}
            {activePortal === 'company' && (<div className="flex items-center justify-between">
                <span>New Recruiting Partner?</span>
                <Link to="/register/company" className="font-bold text-emerald-700 hover:underline">
                  Register Company Profile →
                </Link>
              </div>)}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <p>© 2026 MIT Academy of Engineering, Pune. Corporate Relations & Placement Cell.</p>
        <p className="text-[11px] text-slate-400 font-mono">
          Campus Placement Coordination Portal
        </p>
      </footer>
    </div>);
};
/* Unified Gateway Route Wrappers */
export const StudentLoginPage = () => <LoginPage initialPortal="student"/>;
export const CrpcLoginPage = () => <LoginPage initialPortal="crpc"/>;
export const CompanyLoginPage = () => <LoginPage initialPortal="company"/>;
/* Backward-compatible redirects for legacy 6-role routes */
export const SuperAdminLoginPage = () => <Navigate to="/login/crpc" replace/>;
export const PlacementOfficerLoginPage = () => <Navigate to="/login/crpc" replace/>;
export const DeptCoordinatorLoginPage = () => <Navigate to="/login/crpc" replace/>;
export const CompanyRecruiterLoginPage = () => <Navigate to="/login/company" replace/>;
export const CompanyInterviewerLoginPage = () => <Navigate to="/login/company" replace/>;
export default LoginPage;
