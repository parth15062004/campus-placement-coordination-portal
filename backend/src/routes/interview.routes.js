import { Router } from 'express';
import { InterviewController } from '../controllers/interview.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/', InterviewController.getInterviews);
router.post('/', authorizeRoles('CRPC_COORDINATOR'), InterviewController.scheduleInterview);

export default router;
