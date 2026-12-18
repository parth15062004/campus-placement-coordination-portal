import React from 'react';

/**
 * Fixed, ATS-friendly resume template.
 * Follows professional resume conventions:
 * - Clean high-contrast typography
 * - Semantic section titles
 * - No photographs, progress bars, or multi-column clutter
 * - Standard A4 proportions and margin-safe layout
 */
export const ResumePreview = ({ resumeData }) => {
    if (!resumeData) return null;

    const {
        name = 'Student Name',
        email = '',
        personalEmail = '',
        phone = '',
        city = '',
        state = '',
        degree = 'B.Tech',
        department = 'Engineering',
        graduationBatch = 2026,
        cgpa = 0,
        tenthPercentage = null,
        tenthBoard = '',
        twelfthPercentage = null,
        twelfthBoard = '',
        skills = [],
        projects = [],
        internships = [],
        certifications = [],
        codingProfiles = []
    } = resumeData;

    const contactParts = [
        phone,
        personalEmail || email,
        city && state ? `${city}, ${state}` : city || state
    ].filter(Boolean);

    return (
        <div 
            id="ats-resume-document"
            className="w-full max-w-[800px] mx-auto bg-white text-slate-900 p-8 sm:p-10 shadow-md border border-slate-200 font-sans leading-relaxed text-xs print:p-0 print:shadow-none print:border-none print:max-w-none print:w-full"
            style={{ minHeight: '1050px' }}
        >
            {/* Header: Student Name & Contact */}
            <header className="text-center pb-4 border-b-2 border-slate-800">
                <h1 className="text-2xl font-extrabold uppercase tracking-wider text-slate-900 mb-1.5">
                    {name}
                </h1>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-700">
                    {contactParts.map((item, index) => (
                        <React.Fragment key={index}>
                            {index > 0 && <span className="text-slate-400">|</span>}
                            <span>{item}</span>
                        </React.Fragment>
                    ))}
                </div>
                {/* Linked Profile URLs */}
                {codingProfiles && codingProfiles.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-600 mt-1">
                        {codingProfiles.map((cp, idx) => (
                            <React.Fragment key={idx}>
                                {idx > 0 && <span className="text-slate-400">·</span>}
                                <a 
                                    href={cp.profileUrl} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="text-slate-800 underline font-medium hover:text-blue-700"
                                >
                                    {cp.platform}: {cp.username}
                                </a>
                            </React.Fragment>
                        ))}
                    </div>
                )}
            </header>

            {/* Education Section */}
            <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                    Education
                </h2>
                <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                        <div>
                            <p className="font-bold text-slate-900 text-xs">
                                MIT Academy of Engineering, Pune
                            </p>
                            <p className="text-slate-700 text-xs">
                                {degree} in {department}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="font-semibold text-slate-800">Batch of {graduationBatch}</span>
                            <p className="font-bold text-slate-900">
                                CGPA: {typeof cgpa === 'number' ? cgpa.toFixed(2) : cgpa} / 10.0
                            </p>
                        </div>
                    </div>

                    {(tenthPercentage || twelfthPercentage) && (
                        <div className="text-[11px] text-slate-600 flex flex-wrap gap-4 pt-1">
                            {twelfthPercentage && (
                                <span>
                                    <strong>Class XII ({twelfthBoard || 'State Board'}):</strong> {twelfthPercentage}%
                                </span>
                            )}
                            {tenthPercentage && (
                                <span>
                                    <strong>Class X ({tenthBoard || 'CBSE'}):</strong> {tenthPercentage}%
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Technical Skills Section */}
            {skills && skills.length > 0 && (
                <section className="mt-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                        Technical Skills
                    </h2>
                    <p className="text-xs text-slate-800 leading-normal">
                        <strong className="text-slate-900">Proficiencies & Technologies: </strong>
                        {skills.join(' • ')}
                    </p>
                </section>
            )}

            {/* Selected Academic & Engineering Projects */}
            {projects && projects.length > 0 && (
                <section className="mt-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                        Selected Projects
                    </h2>
                    <div className="space-y-3.5">
                        {projects.map((proj, idx) => (
                            <div key={proj.id || idx}>
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <h3 className="font-bold text-slate-900 text-xs">
                                        {proj.title}
                                    </h3>
                                    {proj.repoUrl && (
                                        <a 
                                            href={proj.repoUrl} 
                                            target="_blank" 
                                            rel="noreferrer" 
                                            className="text-[11px] text-slate-600 underline font-mono"
                                        >
                                            {proj.repoUrl.replace(/^https?:\/\//, '')}
                                        </a>
                                    )}
                                </div>
                                {proj.technologies && proj.technologies.length > 0 && (
                                    <p className="text-[11px] font-semibold text-slate-700 italic mb-1">
                                        Technologies: {proj.technologies.join(', ')}
                                    </p>
                                )}
                                <p className="text-slate-700 text-xs leading-normal">
                                    {proj.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Industry Internships & Experience */}
            {internships && internships.length > 0 && (
                <section className="mt-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                        Experience & Internships
                    </h2>
                    <div className="space-y-3">
                        {internships.map((intern, idx) => (
                            <div key={intern.id || idx}>
                                <div className="flex justify-between items-baseline">
                                    <h3 className="font-bold text-slate-900 text-xs">
                                        {intern.role} — <span className="font-semibold text-slate-800">{intern.company}</span>
                                    </h3>
                                    <span className="text-[11px] font-medium text-slate-600">
                                        {intern.duration} {intern.location && `| ${intern.location}`}
                                    </span>
                                </div>
                                {intern.description && (
                                    <p className="text-slate-700 text-xs mt-1 leading-normal">
                                        {intern.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Competitive Programming & Coding Profiles */}
            {codingProfiles && codingProfiles.length > 0 && (
                <section className="mt-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                        Competitive Programming & Coding Achievements
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {codingProfiles.map((cp, idx) => (
                            <div key={idx} className="flex justify-between items-center py-1 border-b border-slate-100">
                                <span className="font-bold text-slate-800">{cp.platform} ({cp.username})</span>
                                <span className="text-slate-600 text-[11px]">
                                    {cp.solvedCount ? `${cp.solvedCount} Solved` : ''} 
                                    {cp.rating ? ` · Rating: ${cp.rating}` : ''}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Certifications (if present) */}
            {certifications && certifications.length > 0 && (
                <section className="mt-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
                        Certifications & Accreditations
                    </h2>
                    <ul className="list-disc list-inside space-y-1 text-slate-700 text-xs">
                        {certifications.map((cert, idx) => (
                            <li key={idx}>
                                <span className="font-semibold text-slate-800">{cert.title || cert.name || cert}</span>
                                {cert.issuer && ` — ${cert.issuer}`}
                                {cert.issueDate && ` (${cert.issueDate})`}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
};
