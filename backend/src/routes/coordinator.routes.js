import { Router } from 'express';
import { CoordinatorController } from '../controllers/coordinator.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('CRPC_COORDINATOR'));

router.get('/', CoordinatorController.getCoordinators);
router.post('/', CoordinatorController.createCoordinator);
router.patch('/:id/status', CoordinatorController.toggleCoordinatorStatus);
router.patch('/:id/toggle-status', CoordinatorController.toggleCoordinatorStatus);
router.patch('/:id', CoordinatorController.toggleCoordinatorStatus);

export default router;
