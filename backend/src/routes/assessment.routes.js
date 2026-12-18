import { Router } from 'express';
import { AssessmentController } from '../controllers/assessment.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);

router.get('/', AssessmentController.getAssessments);
router.get('/:id', AssessmentController.getAssessmentById);
router.post('/:id/attempts', AssessmentController.submitAttempt);
router.get('/my/attempts', AssessmentController.getMyAttempts);

export default router;
