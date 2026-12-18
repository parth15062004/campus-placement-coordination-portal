/**
 * Clean ATS Resume Printing and PDF Generation Service
 * Renders the resume into an isolated print window so only the resume document is exported/printed,
 * omitting any app navigation, sidebars, headers, and buttons.
 */
export const printResumeDocument = (resumeData) => {
    if (!resumeData) return;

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

    const printWindow = window.open('', '_blank', 'width=900,height=1000');
    if (!printWindow) {
        alert('Please allow popups to export the resume PDF.');
        return;
    }

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>${name} - Resume</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 15mm 15mm 15mm 15mm;
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            color: #111827;
            background: #ffffff;
            font-size: 11pt;
            line-height: 1.45;
            padding: 20px;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #1f2937;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .name {
            font-size: 20pt;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #0f172a;
            margin-bottom: 4px;
        }
        .contact {
            font-size: 9.5pt;
            color: #374151;
        }
        .contact span {
            margin: 0 4px;
        }
        .profiles {
            font-size: 9pt;
            color: #4b5563;
            margin-top: 4px;
        }
        .profiles a {
            color: #1f2937;
            text-decoration: underline;
            margin: 0 4px;
        }
        .section {
            margin-top: 14px;
        }
        .section-title {
            font-size: 10.5pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            border-bottom: 1px solid #94a3b8;
            padding-bottom: 3px;
            margin-bottom: 8px;
            color: #0f172a;
        }
        .entry {
            margin-bottom: 10px;
        }
        .entry-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
        }
        .entry-title {
            font-weight: 700;
            font-size: 10.5pt;
            color: #111827;
        }
        .entry-subtitle {
            font-size: 9.5pt;
            color: #4b5563;
        }
        .entry-meta {
            font-size: 9.5pt;
            text-align: right;
            color: #374151;
        }
        .entry-meta strong {
            color: #0f172a;
        }
        .tech-stack {
            font-size: 9pt;
            font-style: italic;
            color: #4b5563;
            margin-top: 1px;
            margin-bottom: 3px;
        }
        .description {
            font-size: 9.5pt;
            color: #374151;
            line-height: 1.4;
        }
        .skills-list {
            font-size: 9.5pt;
            color: #374151;
        }
        .profiles-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6px;
            font-size: 9pt;
        }
        .profile-item {
            display: flex;
            justify-content: space-between;
            padding: 3px 0;
            border-bottom: 1px dotted #e2e8f0;
        }
        @media print {
            body {
                padding: 0;
            }
            a {
                text-decoration: none;
                color: #111827;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="name">${name}</div>
        <div class="contact">
            ${contactParts.join(' <span>|</span> ')}
        </div>
        ${codingProfiles && codingProfiles.length > 0 ? `
        <div class="profiles">
            ${codingProfiles.map(cp => `<span>${cp.platform}: ${cp.username}</span>`).join(' · ')}
        </div>` : ''}
    </div>

    <!-- Education -->
    <div class="section">
        <div class="section-title">Education</div>
        <div class="entry">
            <div class="entry-header">
                <div>
                    <div class="entry-title">MIT Academy of Engineering, Pune</div>
                    <div class="entry-subtitle">${degree} in ${department}</div>
                </div>
                <div class="entry-meta">
                    <div>Batch of ${graduationBatch}</div>
                    <div><strong>CGPA: ${typeof cgpa === 'number' ? cgpa.toFixed(2) : cgpa} / 10.0</strong></div>
                </div>
            </div>
            ${(tenthPercentage || twelfthPercentage) ? `
            <div style="font-size: 9pt; color: #4b5563; margin-top: 4px;">
                ${twelfthPercentage ? `Class XII (${twelfthBoard || 'State Board'}): ${twelfthPercentage}% &nbsp;&nbsp;|&nbsp;&nbsp; ` : ''}
                ${tenthPercentage ? `Class X (${tenthBoard || 'CBSE'}): ${tenthPercentage}%` : ''}
            </div>` : ''}
        </div>
    </div>

    <!-- Skills -->
    ${skills && skills.length > 0 ? `
    <div class="section">
        <div class="section-title">Technical Skills</div>
        <div class="skills-list">
            <strong>Proficiencies & Core Competencies:</strong> ${skills.join(' • ')}
        </div>
    </div>` : ''}

    <!-- Selected Projects -->
    ${projects && projects.length > 0 ? `
    <div class="section">
        <div class="section-title">Selected Projects</div>
        ${projects.map(p => `
        <div class="entry">
            <div class="entry-header">
                <div class="entry-title">${p.title}</div>
                ${p.repoUrl ? `<div class="entry-subtitle">${p.repoUrl.replace(/^https?:\/\//, '')}</div>` : ''}
            </div>
            ${p.technologies && p.technologies.length > 0 ? `<div class="tech-stack">Technologies: ${p.technologies.join(', ')}</div>` : ''}
            <div class="description">${p.description || ''}</div>
        </div>
        `).join('')}
    </div>` : ''}

    <!-- Experience / Internships -->
    ${internships && internships.length > 0 ? `
    <div class="section">
        <div class="section-title">Work Experience & Internships</div>
        ${internships.map(i => `
        <div class="entry">
            <div class="entry-header">
                <div class="entry-title">${i.role} — ${i.company}</div>
                <div class="entry-meta">${i.duration || ''} ${i.location ? `| ${i.location}` : ''}</div>
            </div>
            ${i.description ? `<div class="description">${i.description}</div>` : ''}
        </div>
        `).join('')}
    </div>` : ''}

    <!-- Coding Profiles -->
    ${codingProfiles && codingProfiles.length > 0 ? `
    <div class="section">
        <div class="section-title">Competitive Programming & Coding Profiles</div>
        <div class="profiles-grid">
            ${codingProfiles.map(cp => `
            <div class="profile-item">
                <span><strong>${cp.platform}</strong> (${cp.username})</span>
                <span>${cp.solvedCount ? `${cp.solvedCount} Solved` : ''} ${cp.rating ? `[${cp.rating}]` : ''}</span>
            </div>
            `).join('')}
        </div>
    </div>` : ''}

    <!-- Certifications -->
    ${certifications && certifications.length > 0 ? `
    <div class="section">
        <div class="section-title">Certifications</div>
        <ul style="font-size: 9.5pt; color: #374151; padding-left: 18px; margin-top: 4px;">
            ${certifications.map(c => `
            <li style="margin-bottom: 2px;">
                <strong>${c.title || c.name || c}</strong> ${c.issuer ? `— ${c.issuer}` : ''} ${c.issueDate ? `(${c.issueDate})` : ''}
            </li>
            `).join('')}
        </ul>
    </div>` : ''}

    <script>
        window.onload = function() {
            setTimeout(function() {
                window.print();
            }, 300);
        };
    </script>
</body>
</html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
};
