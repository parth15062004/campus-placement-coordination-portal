import { Router } from 'express';
import { DriveController } from '../controllers/drive.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createDriveSchema, updateDriveStatusSchema } from '../validators/drive.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', DriveController.getDrives);
router.get('/:id', DriveController.getDriveById);
router.post('/', authorizeRoles('COMPANY_RECRUITER', 'CRPC_COORDINATOR'), validate(createDriveSchema), DriveController.createDrive);
router.patch('/:id/status', authorizeRoles('CRPC_COORDINATOR', 'COMPANY_RECRUITER'), validate(updateDriveStatusSchema), DriveController.updateDriveStatus);
router.post('/:id/publish', authorizeRoles('CRPC_COORDINATOR'), DriveController.publishDrive);

export default router;
