import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
export const HomeFooter = () => {
    return (<footer className="bg-[#172B45] text-white pt-12 pb-8 border-t border-[#17365D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <img src="/assets/brand/mitaoe-logo.jpg" alt="MITAOE" className="w-9 h-9 object-contain rounded bg-white p-0.5"/>
              <span className="text-sm font-extrabold tracking-tight">MITAOE CRPC</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Corporate Relations & Placement Cell, MIT Academy of Engineering, Pune. Dedicated to fostering high-trust industry partnerships and empowering students with premier career pathways.
            </p>
            <div className="text-[11px] text-slate-400">
              Autonomous Institute Affiliated to SPPU · Approved by AICTE
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E0B66D] mb-3">
              Portals & Access
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link to="/login/student" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-[#3974C6]"/>
                  <span>Student Portal</span>
                </Link>
              </li>
              <li>
                <Link to="/login/crpc" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-[#3974C6]"/>
                  <span>CRPC Governance Portal</span>
                </Link>
              </li>
              <li>
                <Link to="/login/company" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-[#3974C6]"/>
                  <span>Company Partner Portal</span>
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-slate-400"/>
                  <span>Password Recovery</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Placement Policy Highlights */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E0B66D] mb-3">
              Policy & Governance
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li>• Single Offer Institutional Rule</li>
              <li>• Dream & Super-Dream Package Tiers</li>
              <li>• Academic Eligibility Governance</li>
              <li>• Standardized Technical Rubrics</li>
              <li>• Transparent Institutional Audit Trail</li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E0B66D] mb-3">
              Placement Cell Office
            </h4>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#3974C6] shrink-0 mt-0.5"/>
                <span>CRPC Directorate, Ground Floor, Academic Block B, MITAOE, Dehu Phata, Alandi (D), Pune - 412105</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#3974C6] shrink-0"/>
                <span>crpc@mitaoe.ac.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#3974C6] shrink-0"/>
                <span>+91 020 30253500</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-slate-700/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <p>© 2026 MIT Academy of Engineering, Pune. All Rights Reserved.</p>
          <p className="font-mono text-[11px] text-slate-500">
            Campus Placement Coordination Portal
          </p>
        </div>
      </div>
    </footer>);
};
export default HomeFooter;
