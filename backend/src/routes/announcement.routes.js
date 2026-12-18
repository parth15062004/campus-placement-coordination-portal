import { Router } from 'express';
import { AnnouncementController } from '../controllers/announcement.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/', AnnouncementController.getAnnouncements);
router.post('/', authorizeRoles('CRPC_COORDINATOR'), AnnouncementController.createAnnouncement);

export default router;
