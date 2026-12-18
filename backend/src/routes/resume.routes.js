import { Router } from 'express';
import { ResumeController } from '../controllers/resume.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('STUDENT'), ResumeController.getResumeVersions);
router.post('/', authorizeRoles('STUDENT'), ResumeController.createResumeVersion);
router.get('/:id/download', ResumeController.downloadResumePdf);
router.delete('/:id', authorizeRoles('STUDENT'), ResumeController.deleteResumeVersion);

export default router;
