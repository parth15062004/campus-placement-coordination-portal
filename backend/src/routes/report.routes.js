import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/overview', authorizeRoles('CRPC_COORDINATOR', 'DEPARTMENT_COORDINATOR', 'COMPANY_RECRUITER'), ReportController.getOverview);
router.get('/audit-logs', authorizeRoles('CRPC_COORDINATOR'), ReportController.getAuditLogs);

export default router;
