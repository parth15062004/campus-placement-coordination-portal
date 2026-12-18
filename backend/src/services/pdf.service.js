import PDFDocument from 'pdfkit';

export class PdfService {
  /**
   * Generates a professional single-page ATS-friendly resume PDF buffer.
   */
  static generateResumePdf(portfolioSnapshot, selectedProjectIds = []) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 36, bottom: 36, left: 36, right: 36 }
        });

        const buffers = [];
        doc.on('data', chunk => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', err => reject(err));

        const student = portfolioSnapshot || {};
        const name = student.name || 'Student Name';
        const email = student.personalEmail || student.email || '';
        const phone = student.phone || '';
        const location = [student.city, student.state].filter(Boolean).join(', ') || 'Pune, India';
        const degree = `${student.degree || 'B.Tech'} in ${student.department || 'Engineering'}`;
        const batch = `Class of ${student.graduationBatch || 2026}`;

        // Header
        doc.fontSize(20).font('Helvetica-Bold').fillColor('#182B32').text(name, { align: 'center' });
        doc.moveDown(0.2);
        
        // Contact details
        const contactLine = [email, phone, location].filter(Boolean).join('  |  ');
        doc.fontSize(9).font('Helvetica').fillColor('#475569').text(contactLine, { align: 'center' });
        doc.moveDown(0.5);

        // Divider
        doc.strokeColor('#CBD5E1').lineWidth(0.75).moveTo(36, doc.y).lineTo(559, doc.y).stroke();
        doc.moveDown(0.5);

        // Section: Education
        doc.fontSize(11).font('Helvetica-Bold').fillColor('#3974C6').text('EDUCATION');
        doc.moveDown(0.2);
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#1E293B').text('MIT Academy of Engineering, Pune');
        doc.fontSize(9).font('Helvetica').fillColor('#334155').text(`${degree} (${batch})`);
        
        const cgpaText = student.cgpa ? `Cumulative CGPA: ${Number(student.cgpa).toFixed(2)} / 10.0` : '';
        const tenthText = student.tenthPercentage ? `Class 10th: ${student.tenthPercentage}%` : '';
        const twelfthText = student.twelfthPercentage ? `Class 12th: ${student.twelfthPercentage}%` : '';
        const scoresLine = [cgpaText, twelfthText, tenthText].filter(Boolean).join('   |   ');
        if (scoresLine) {
          doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#64748B').text(scoresLine);
        }
        doc.moveDown(0.5);

        // Section: Skills
        const skills = Array.isArray(student.skills) ? student.skills : [];
        if (skills.length > 0) {
          doc.fontSize(11).font('Helvetica-Bold').fillColor('#3974C6').text('TECHNICAL SKILLS');
          doc.moveDown(0.2);
          doc.fontSize(9).font('Helvetica').fillColor('#334155').text(skills.join(', '));
          doc.moveDown(0.5);
        }

        // Section: Projects
        const allProjects = Array.isArray(student.projects) ? student.projects : [];
        const projectsToInclude = selectedProjectIds.length > 0
          ? allProjects.filter(p => selectedProjectIds.includes(p.id))
          : allProjects.slice(0, 3);

        if (projectsToInclude.length > 0) {
          doc.fontSize(11).font('Helvetica-Bold').fillColor('#3974C6').text('TECHNICAL PROJECTS');
          doc.moveDown(0.2);
          for (const proj of projectsToInclude) {
            doc.fontSize(9.5).font('Helvetica-Bold').fillColor('#1E293B').text(proj.title);
            if (proj.technologies && proj.technologies.length > 0) {
              const tech = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : proj.technologies;
              doc.fontSize(8).font('Helvetica-Oblique').fillColor('#3974C6').text(`Tech: ${tech}`);
            }
            if (proj.description) {
              doc.fontSize(8.5).font('Helvetica').fillColor('#475569').text(proj.description);
            }
            doc.moveDown(0.3);
          }
          doc.moveDown(0.2);
        }

        // Section: Internships / Work Experience
        const internships = Array.isArray(student.internships) ? student.internships : [];
        if (internships.length > 0) {
          doc.fontSize(11).font('Helvetica-Bold').fillColor('#3974C6').text('WORK EXPERIENCE & INTERNSHIPS');
          doc.moveDown(0.2);
          for (const intern of internships.slice(0, 2)) {
            doc.fontSize(9.5).font('Helvetica-Bold').fillColor('#1E293B').text(`${intern.role} — ${intern.company}`);
            if (intern.duration) {
              doc.fontSize(8).font('Helvetica-Oblique').fillColor('#64748B').text(intern.duration);
            }
            if (intern.description) {
              doc.fontSize(8.5).font('Helvetica').fillColor('#475569').text(intern.description);
            }
            doc.moveDown(0.3);
          }
          doc.moveDown(0.2);
        }

        // Section: Certifications
        const certs = Array.isArray(student.certifications) ? student.certifications : [];
        if (certs.length > 0) {
          doc.fontSize(11).font('Helvetica-Bold').fillColor('#3974C6').text('CERTIFICATIONS & CREDENTIALS');
          doc.moveDown(0.2);
          for (const c of certs.slice(0, 3)) {
            doc.fontSize(8.5).font('Helvetica').fillColor('#334155').text(`• ${c.name} (${c.issuer})`);
          }
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
