import { Assessment } from '../models/Assessment.js';
import { AssessmentAttempt } from '../models/AssessmentAttempt.js';

export class AssessmentService {
  /**
   * Lists available assessments.
   */
  static async getAssessments(userRole = 'STUDENT') {
    const query = { status: 'ACTIVE' };
    const list = await Assessment.find(query).lean();
    
    // For students, strip correct options and explanations until submitted
    if (userRole === 'STUDENT') {
      return list.map(a => ({
        ...a,
        questions: (a.questions || []).map(q => {
          const { correctOption, explanation, ...rest } = q;
          return rest;
        })
      }));
    }
    return list;
  }

  /**
   * Retrieves single assessment by ID.
   */
  static async getAssessmentById(id, userRole = 'STUDENT') {
    const a = await Assessment.findOne({ $or: [{ _id: id }, { legacyId: id }] }).lean();
    if (!a) {
      throw new Error('Assessment not found');
    }

    if (userRole === 'STUDENT') {
      return {
        ...a,
        questions: (a.questions || []).map(q => {
          const { correctOption, explanation, ...rest } = q;
          return rest;
        })
      };
    }
    return a;
  }

  /**
   * Authoritatively evaluates and scores an assessment attempt.
   */
  static async submitAttempt(assessmentId, studentUser, userAnswers = {}) {
    const assessment = await Assessment.findOne({ $or: [{ _id: assessmentId }, { legacyId: assessmentId }] });
    if (!assessment) {
      throw new Error('Assessment not found');
    }

    const questions = assessment.questions || [];
    let score = 0;
    let maxScore = 0;
    let attemptedCount = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    for (const q of questions) {
      const qId = q.id;
      const qMarks = Number(q.marks) || 4;
      const qNeg = Number(q.negativeMarks) || 0;
      maxScore += qMarks;

      const answered = userAnswers[qId];
      if (answered !== undefined && answered !== null && answered !== '') {
        attemptedCount += 1;
        if (answered === q.correctOption) {
          score += qMarks;
          correctCount += 1;
        } else {
          score -= qNeg;
          incorrectCount += 1;
        }
      }
    }

    const percentage = maxScore > 0 ? Math.round((Math.max(0, score) / maxScore) * 100) : 0;
    const isQualified = percentage >= (assessment.passThresholdPercentage || 60);

    const attempt = await AssessmentAttempt.create({
      assessmentId: String(assessment._id),
      studentId: String(studentUser.studentId || studentUser._id),
      studentName: studentUser.name,
      startedAt: new Date(Date.now() - (assessment.durationMinutes || 20) * 60 * 1000).toISOString(),
      submittedAt: new Date().toISOString(),
      userAnswers,
      score: Math.max(0, score),
      maxScore,
      percentage,
      isQualified
    });

    return {
      attemptId: attempt._id,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      isQualified: attempt.isQualified,
      attemptedCount,
      correctCount,
      incorrectCount,
      passThresholdPercentage: assessment.passThresholdPercentage || 60
    };
  }

  /**
   * Retrieves past attempts for a student.
   */
  static async getStudentAttempts(studentIdentifier) {
    return await AssessmentAttempt.find({
      $or: [{ studentId: studentIdentifier }, { studentId: String(studentIdentifier) }]
    }).sort({ createdAt: -1 }).lean();
  }
}
