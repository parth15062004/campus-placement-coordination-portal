import { Router } from 'express';
import { CompanyController } from '../controllers/company.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

// Public company registration
router.post('/register', CompanyController.createCompany);

router.use(authenticate);

router.get('/', CompanyController.getCompanies);
router.get('/:id', CompanyController.getCompanyById);
router.post('/', authorizeRoles('CRPC_COORDINATOR'), CompanyController.createCompany);
router.patch('/:id', authorizeRoles('CRPC_COORDINATOR', 'COMPANY_RECRUITER'), CompanyController.updateCompany);
router.patch('/:id/status', authorizeRoles('CRPC_COORDINATOR'), CompanyController.updateCompanyStatus);
router.post('/:id/approve', authorizeRoles('CRPC_COORDINATOR'), (req, res, next) => {
  req.body.status = 'VERIFIED';
  return CompanyController.updateCompanyStatus(req, res, next);
});

export default router;
