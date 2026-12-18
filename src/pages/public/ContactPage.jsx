import React, { useState } from 'react';
import HomeNavbar from '../../components/public/HomeNavbar';
import HomeFooter from '../../components/public/HomeFooter';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
export const ContactPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        organization: '',
        subject: 'Campus Recruitment Drive Inquiry',
        message: ''
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
    };
    return (<div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <HomeNavbar />

      <div className="bg-[#17365D] text-white py-12 px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-3xl font-black">Contact CRPC Directorate</h1>
        <p className="text-xs text-slate-300 mt-2">
          Corporate Relations & Placement Cell · MIT Academy of Engineering, Pune
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Coordinates Details */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-4">Placement Cell Office</h3>
              <div className="space-y-4 text-xs text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#3974C6] shrink-0 mt-0.5"/>
                  <div>
                    <p className="font-bold text-slate-900">Campus Address</p>
                    <p className="text-slate-500 mt-0.5 leading-relaxed">
                      CRPC Directorate, Ground Floor, Academic Block B, MIT Academy of Engineering, Dehu Phata, Alandi (D), Pune - 412105, Maharashtra, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#3974C6] shrink-0 mt-0.5"/>
                  <div>
                    <p className="font-bold text-slate-900">Official Correspondence</p>
                    <p className="text-slate-500 mt-0.5">crpc@mitaoe.ac.in</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#3974C6] shrink-0 mt-0.5"/>
                  <div>
                    <p className="font-bold text-slate-900">Direct Telephone</p>
                    <p className="text-slate-500 mt-0.5">+91 020 30253500</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#EFF5FF] border border-[#BDD5F8] rounded-2xl p-6">
              <h4 className="text-xs font-bold text-[#17365D] uppercase tracking-wider mb-2">
                Corporate Hiring Season
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                Organizations seeking to schedule campus recruitment drives, pre-placement presentations, or technical internship cohorts are encouraged to submit drive proposals or register online through our corporate gateway.
              </p>
            </div>
          </div>

          {/* Official Inquiry Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4">Send an Official Inquiry</h3>

            {submitted ? (<div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2.5"/>
                <h4 className="text-sm font-bold text-slate-900">Inquiry Submitted</h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Thank you for reaching out. The CRPC Placement Directorate will review your communication and respond shortly.
                </p>
                <button type="button" onClick={() => {
                setSubmitted(false);
                setFormData({
                    name: '',
                    email: '',
                    organization: '',
                    subject: 'Campus Recruitment Drive Inquiry',
                    message: ''
                });
            }} className="mt-4 px-4 py-2 text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-xl transition-colors cursor-pointer">
                  Send Another Inquiry
                </button>
              </div>) : (<form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Your Full Name
                  </label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Ramesh Joshi" className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300"/>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Corporate / Institutional Email
                  </label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="e.g. ramesh@company.com" className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300"/>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Organization / Department
                  </label>
                  <input type="text" required value={formData.organization} onChange={e => setFormData({ ...formData, organization: e.target.value })} placeholder="e.g. Google India / Faculty Coordinator" className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300"/>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Message
                  </label>
                  <textarea rows={4} required value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} placeholder="Details about recruitment schedules, eligibility criteria, or queries..." className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-300"/>
                </div>

                <button type="submit" className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#3974C6] hover:bg-[#2d60a6] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                  <span>Submit Inquiry</span>
                  <Send className="w-3.5 h-3.5"/>
                </button>
              </form>)}
          </div>
        </div>
      </div>

      <HomeFooter />
    </div>);
};
export default ContactPage;
