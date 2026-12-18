import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { usePlacement } from '../../context/PlacementContext';
import { LogIn, ArrowRight, Menu, X } from 'lucide-react';
export const HomeNavbar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { currentUser } = usePlacement();
    const navigate = useNavigate();
    const location = useLocation();
    const handlePortalAccess = () => {
        if (currentUser) {
            switch (currentUser.role) {
                case 'STUDENT':
                    navigate('/student/dashboard');
                    break;
                case 'CRPC_SUPER_ADMIN':
                    navigate('/admin/overview');
                    break;
                case 'CRPC_OFFICER':
                    navigate('/officer/dashboard');
                    break;
                case 'DEPT_COORDINATOR':
                    navigate('/coordinator/dashboard');
                    break;
                case 'COMPANY_RECRUITER':
                    navigate('/company/dashboard');
                    break;
                case 'COMPANY_INTERVIEWER':
                    navigate('/interviewer/workspace');
                    break;
                default:
                    navigate('/login');
            }
        }
        else {
            navigate('/login');
        }
    };
    const getSectionHref = (hash) => {
        return location.pathname === '/' ? hash : `/${hash}`;
    };
    return (<header className="public-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* LEFT: Institutional Logo & Full Main Title */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img src="/assets/brand/mitaoe-logo.jpg" alt="MIT Academy of Engineering" className="h-8 sm:h-9 w-auto object-contain shrink-0 rounded"/>
            <div className="flex flex-col justify-center shrink-0">
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight leading-tight whitespace-nowrap group-hover:text-[#3974C6] transition-colors">
                Campus Placement <span className="text-[#3974C6]">Coordination Portal</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-tight whitespace-nowrap hidden sm:block">
                Corporate Relations & Placement Cell · MITAOE
              </span>
            </div>
          </Link>

          {/* RIGHT: Navigation Links + Action Button Grouped with Symmetric Spacing */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-4 shrink-0">
            <nav className="flex items-center gap-1 xl:gap-2">
              <Link to="/" className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${location.pathname === '/'
            ? 'text-[#3974C6] font-bold bg-blue-50/90'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}>
                Home
              </Link>
              <Link to="/about" className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${location.pathname === '/about'
            ? 'text-[#3974C6] font-bold bg-blue-50/90'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}>
                About<span className="hidden xl:inline"> CRPC</span>
              </Link>
              <a href={getSectionHref('#features')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 whitespace-nowrap transition-colors">
                <span className="hidden xl:inline">Platform </span>Features
              </a>
              <a href={getSectionHref('#portals')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 whitespace-nowrap transition-colors">
                Portals<span className="hidden xl:inline"> Access</span>
              </a>
              <a href={getSectionHref('#workflow')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 whitespace-nowrap transition-colors">
                <span className="hidden xl:inline">Recruitment </span>Workflow
              </a>
              <Link to="/contact" className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${location.pathname === '/contact'
            ? 'text-[#3974C6] font-bold bg-blue-50/90'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}>
                Contact
              </Link>
            </nav>

            {/* Subtle Divider between Nav & CTA */}
            <div className="h-5 w-px bg-slate-200/90 hidden xl:block"/>

            {/* Action CTA Button */}
            <button onClick={handlePortalAccess} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3974C6] hover:bg-[#2d60a6] transition-all shadow-xs hover:shadow cursor-pointer whitespace-nowrap">
              <span>{currentUser ? 'My Dashboard' : 'Sign In to Portal'}</span>
              {currentUser ? <ArrowRight className="w-3.5 h-3.5"/> : <LogIn className="w-3.5 h-3.5"/>}
            </button>
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="lg:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu" className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer">
              {mobileMenuOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (<div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-1.5 shadow-lg">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            Home
          </Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            About CRPC
          </Link>
          <a href={getSectionHref('#features')} onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            Platform Features
          </a>
          <a href={getSectionHref('#portals')} onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            Portal Access
          </a>
          <a href={getSectionHref('#workflow')} onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            Recruitment Workflow
          </a>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block text-xs font-semibold text-slate-700 hover:text-[#3974C6] px-3 py-2 rounded-lg hover:bg-slate-50">
            Contact Placement Cell
          </Link>
          <div className="pt-2">
            <button onClick={() => {
                setMobileMenuOpen(false);
                handlePortalAccess();
            }} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#3974C6] hover:bg-[#2d60a6] transition-all cursor-pointer shadow-xs">
              <span>{currentUser ? 'My Dashboard' : 'Sign In to Portal'}</span>
              {currentUser ? <ArrowRight className="w-3.5 h-3.5"/> : <LogIn className="w-3.5 h-3.5"/>}
            </button>
          </div>
        </div>)}
    </header>);
};
export default HomeNavbar;
