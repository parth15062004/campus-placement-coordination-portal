import { Router } from 'express';
import { PlacementController } from '../controllers/placement.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/', PlacementController.getPlacements);
router.post('/confirm', authorizeRoles('CRPC_COORDINATOR'), PlacementController.confirmPlacement);

export default router;
