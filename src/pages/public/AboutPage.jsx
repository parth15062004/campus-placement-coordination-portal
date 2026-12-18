import React from 'react';
import HomeNavbar from '../../components/public/HomeNavbar';
import HomeFooter from '../../components/public/HomeFooter';
import { Target, BookOpen, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
export const AboutPage = () => {
    return (<div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <HomeNavbar />

      <div className="bg-[#17365D] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E0B66D] bg-white/10 px-3 py-1 rounded-full border border-white/20">
            Institutional Legacy & Leadership
          </span>
          <h1 className="text-3xl sm:text-4xl font-black mt-3">About CRPC Directorate</h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl mx-auto">
            Corporate Relations and Placement Cell at MIT Academy of Engineering, Pune.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        {/* Dean's Message */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-2">Director's Welcome Message</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            "At MIT Academy of Engineering, our Corporate Relations & Placement Cell bridges academic excellence with industry innovation. Our mission is to ensure every graduate is industry-ready, possessing robust technical competencies, ethical problem-solving capabilities, and adaptability in fast-evolving global engineering domains."
          </p>
          <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
            <div>
              <p className="font-bold text-slate-900">Dr. Vikram Sethi</p>
              <p className="text-slate-500">Dean, Corporate Relations & Placement Cell</p>
            </div>
            <span className="text-[11px] text-[#3974C6] font-semibold">
              MIT Academy of Engineering, Pune
            </span>
          </div>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <Target className="w-8 h-8 text-[#17365D] mb-3"/>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Our Vision</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              To be a premier center of excellence in university-industry collaborations, nurturing engineering talent for impactful careers worldwide.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <BookOpen className="w-8 h-8 text-[#17365D] mb-3"/>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Skill Development</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Structured technical aptitude training, mock coding challenges, and domain interview workshops coordinated with faculty and industry mentors.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <Award className="w-8 h-8 text-[#17365D] mb-3"/>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Equitable Access</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enforced Single Offer policies alongside Dream and Super-Dream tier upgrades ensure fair opportunity allocation across all academic disciplines.
            </p>
          </div>
        </div>

        {/* Governance Guidelines Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-[#3974C6]"/>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Institutional Placement Governance
            </h4>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
              <span>Mandatory department verification of semester marksheets</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
              <span>Single Offer policy to maximize batch-wide employment</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
              <span>Dream (₹9+ LPA) & Super-Dream (₹18+ LPA) upgrade paths</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
              <span>Transparent audit logs for all interview and offer actions</span>
            </li>
          </ul>
        </div>
      </div>

      <HomeFooter />
    </div>);
};
export default AboutPage;
