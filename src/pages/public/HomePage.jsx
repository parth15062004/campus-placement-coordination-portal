import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HomeNavbar from '../../components/public/HomeNavbar';
import HomeFooter from '../../components/public/HomeFooter';
import { GraduationCap, Building2, Briefcase, ShieldCheck, CheckCircle2, ArrowRight, FileText, Settings, Calendar, Users, Award, Sparkles, ChevronRight } from 'lucide-react';
export const HomePage = () => {
    const navigate = useNavigate();
    const platformFeatures = [
        {
            title: 'Student Portfolio Management',
            icon: FileText,
            description: 'Comprehensive digital profile for verified academic records, semester SGPAs, technical skill certifications, tailored resumes, and project portfolios.'
        },
        {
            title: 'Centralized Placement Coordination',
            icon: Settings,
            description: 'Institutional administration for academic verification, policy enforcement, corporate engagements, and holistic placement operations.'
        },
        {
            title: 'Recruitment Drive Management',
            icon: Calendar,
            description: 'End-to-end drive lifecycle tools: configuring eligibility parameters, publishing drive schedules, coordinating PPTs, and tracking registration deadlines.'
        },
        {
            title: 'Eligibility and Application Tracking',
            icon: ShieldCheck,
            description: 'Automated institutional rule validation checking verified marksheets, branch permissions, backlogs, and real-time application stages.'
        },
        {
            title: 'Assessments and Interview Coordination',
            icon: Users,
            description: 'Proctored technical screening tests, automated score computation with negative marking, interview scheduling, and standardized rubric evaluations.'
        },
        {
            title: 'Offer and Placement Reporting',
            icon: Award,
            description: 'Governed offer letter issuance, automated single-offer policy compliance, Dream and Super-Dream category tracking, and institutional audit reports.'
        }
    ];
    const workflowSteps = [
        {
            step: '1',
            title: 'Company Registration and Verification',
            description: 'Corporate partners register their company profile and receive formal verification from the CRPC Directorate.'
        },
        {
            step: '2',
            title: 'Placement Drive Creation and Approval',
            description: 'Recruiters configure role details, CTC packages, and eligibility criteria, approved by CRPC before publication.'
        },
        {
            step: '3',
            title: 'Student Eligibility and Applications',
            description: 'Eligible students with verified semester marksheets apply with tailored resumes through automated rule checking.'
        },
        {
            step: '4',
            title: 'Assessments, Shortlisting and Interviews',
            description: 'Candidates complete online screening assessments followed by structured technical and HR interview rounds.'
        },
        {
            step: '5',
            title: 'Offers and Placement Reporting',
            description: 'Selected candidates receive formal offer letters governed by institutional single-offer and Dream/Super-Dream policies.'
        }
    ];
    return (<div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <HomeNavbar />

      {/* Hero Section */}
      <section className="hero-banner py-16 lg:py-24 px-4 sm:px-6 lg:px-8 text-center">
        <div className="hero-pattern"/>
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E0B66D] bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#E0B66D]"/>
            <span>Corporate Relations & Placement Cell · MITAOE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Connecting Students, Industry and Campus Recruitment
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            A unified platform for student career portfolios, institutional placement coordination, and corporate recruitment.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a href="#portals" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-[#E0B66D] hover:bg-[#cfa55b] text-[#172B45] shadow-md transition-all cursor-pointer">
              <span>Explore Portals</span>
              <ArrowRight className="w-4 h-4"/>
            </a>
            <Link to="/about" className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition-all">
              Learn About CRPC
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section id="features" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#3974C6] bg-[#EFF5FF] px-3.5 py-1 rounded-full border border-[#BDD5F8]">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3 tracking-tight">
            Comprehensive Institutional Recruitment Capabilities
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Engineered to coordinate high-trust campus hiring through verified academic records, automated eligibility rules, and structured hiring pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platformFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (<div key={idx} className="feature-card flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#EFF5FF] text-[#3974C6] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5"/>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
                </div>
              </div>);
        })}
        </div>
      </section>

      {/* Three Main Portal Access Section */}
      <section id="portals" className="py-16 sm:py-20 bg-white border-y border-slate-200 px-4 sm:px-6 lg:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3974C6] bg-[#EFF5FF] px-3.5 py-1 rounded-full border border-[#BDD5F8]">
              Three Dedicated Gateways
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3 tracking-tight">
              Tailored Portals for Every Stakeholder
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Consolidated into three unified gateways with internal designation and permission controls.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* CARD 1 — STUDENT PORTAL */}
            <div className="bg-slate-50 border border-blue-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#3974C6] flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6"/>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-slate-900">Student Portal</h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 uppercase tracking-wide">
                    Students
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-5">
                  Manage your professional portfolio, academic records, certifications, placement opportunities, applications, assessments and offers.
                </p>

                <div className="border-t border-slate-200/80 pt-4 mb-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Core Modules
                  </span>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0"/>
                      <span>Student Portfolio</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0"/>
                      <span>Placement Opportunities</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0"/>
                      <span>Applications and Assessments</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0"/>
                      <span>Interview and Offer Tracking</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button onClick={() => navigate('/login/student')} className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#3974C6] hover:bg-[#2d60a6] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                <span>Access Student Portal</span>
                <ArrowRight className="w-3.5 h-3.5"/>
              </button>
            </div>

            {/* CARD 2 — CRPC PORTAL */}
            <div className="bg-slate-50 border border-teal-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center mb-4">
                  <Building2 className="w-6 h-6"/>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-slate-900">CRPC Portal</h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-teal-100 text-teal-800 uppercase tracking-wide">
                    Institutional
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-5">
                  A unified institutional workspace for the placement administration team to coordinate recruitment, verify student records and manage placement operations.
                </p>

                <div className="border-t border-slate-200/80 pt-4 mb-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Covers All CRPC Designations
                  </span>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                      <span>Institution and User Administration</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                      <span>Student and Document Verification</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                      <span>Company and Drive Management</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                      <span>Eligibility, Assessments and Interviews</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                      <span>Placement Analytics and Reports</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button onClick={() => navigate('/login/crpc')} className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                <span>Access CRPC Portal</span>
                <ArrowRight className="w-3.5 h-3.5"/>
              </button>
            </div>

            {/* CARD 3 — COMPANY PORTAL */}
            <div className="bg-slate-50 border border-emerald-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                  <Briefcase className="w-6 h-6"/>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-slate-900">Company Portal</h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                    Corporate
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-5">
                  A dedicated recruitment workspace for corporate partners to manage campus hiring, review authorized applicants, coordinate interviews and manage offers.
                </p>

                <div className="border-t border-slate-200/80 pt-4 mb-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Recruiter & Interviewer Tools
                  </span>
                  <ul className="space-y-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>Company Profile</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>Recruitment Drives</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>Candidate Applications and Shortlisting</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>Interview Coordination</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>Offers and Recruitment Outcomes</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button onClick={() => navigate('/login/company')} className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                <span>Access Company Portal</span>
                <ArrowRight className="w-3.5 h-3.5"/>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recruitment Workflow Section */}
      <section id="workflow" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#3974C6] bg-[#EFF5FF] px-3.5 py-1 rounded-full border border-[#BDD5F8]">
            Structured Lifecycle
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3 tracking-tight">
            End-to-End Campus Recruitment Workflow
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Five synchronized stages uniting corporate hiring needs with rigorous institutional academic governance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {workflowSteps.map(step => (<div key={step.step} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative flex flex-col justify-between">
              <div>
                <div className="workflow-step-pill mb-3">{step.step}</div>
                <h4 className="text-xs font-bold text-slate-900 mb-1.5 leading-snug">{step.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{step.description}</p>
              </div>
            </div>))}
        </div>
      </section>

      {/* About CRPC Section Preview */}
      <section className="py-12 sm:py-16 bg-white border-y border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-[#3974C6] bg-[#EFF5FF] px-3 py-1 rounded-full border border-[#BDD5F8]">
            Corporate Relations & Placement Cell
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-3">
            Bridging Academic Excellence with Industry Leadership
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
            The Corporate Relations & Placement Cell (CRPC) at MIT Academy of Engineering, Pune serves as the central liaison between aspiring engineers and premier corporate organizations worldwide. The cell enforces institutional placement policies, conducts year-round skill training, verifies academic transcripts, and hosts campus recruitment seasons with complete transparency.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link to="/about" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3974C6] hover:text-[#2d60a6]">
              <span>Learn More About the Cell & Policy</span>
              <ChevronRight className="w-4 h-4"/>
            </Link>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <Link to="/contact" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
              Contact Placement Cell Office
            </Link>
          </div>
        </div>
      </section>

      {/* Contact & Sign In Call-to-Action */}
      <section id="contact-cta" className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <div className="bg-[#172B45] text-white rounded-3xl p-8 sm:p-12 shadow-md flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E0B66D] bg-white/10 px-3 py-1 rounded-full border border-white/20">
              Campus Placement Portal Access
            </span>
            <h3 className="text-2xl sm:text-3xl font-black mt-3">
              Ready to Access Your Dedicated Workspace?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-lg leading-relaxed">
              Sign in to the student portal, institutional CRPC governance workspace, or corporate partner recruitment console.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button onClick={() => navigate('/login')} className="px-6 py-3 rounded-xl text-xs font-bold bg-[#E0B66D] hover:bg-[#cfa55b] text-[#172B45] transition-all shadow-md cursor-pointer text-center">
              Sign In to Placement Portal
            </button>
            <Link to="/contact" className="px-5 py-3 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 text-center transition-all">
              Inquire with CRPC
            </Link>
          </div>
        </div>
      </section>

      <HomeFooter />
    </div>);
};
export default HomePage;
