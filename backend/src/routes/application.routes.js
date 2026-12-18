import { Router } from 'express';
import { ApplicationController } from '../controllers/application.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { applyDriveSchema, updateStageSchema } from '../validators/application.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', ApplicationController.getApplications);
router.post('/', authorizeRoles('STUDENT'), validate(applyDriveSchema), ApplicationController.apply);

// Company recruiter actions
router.post('/:id/shortlist', authorizeRoles('COMPANY_RECRUITER'), ApplicationController.shortlist);
router.post('/:id/select', authorizeRoles('COMPANY_RECRUITER'), ApplicationController.select);
router.post('/:id/reject', authorizeRoles('COMPANY_RECRUITER'), ApplicationController.reject);
router.patch('/:id/stage', authorizeRoles('COMPANY_RECRUITER', 'CRPC_COORDINATOR'), validate(updateStageSchema), ApplicationController.updateStage);

export default router;
