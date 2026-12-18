import { Router } from 'express';
import { StudentController } from '../controllers/student.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { uploadPhoto } from '../middleware/upload.js';
import { updateProfileSchema, updateAcademicsSchema } from '../validators/student.validator.js';

const router = Router();

// Public photo serving (by random storageKey)
router.get('/photo/:storageKey', StudentController.getPhoto);

// Authenticated student routes
router.use(authenticate);

router.get('/me', authorizeRoles('STUDENT'), StudentController.getMyProfile);
router.patch('/me', authorizeRoles('STUDENT'), validate(updateProfileSchema), StudentController.updateMyProfile);
router.put('/me', authorizeRoles('STUDENT'), validate(updateProfileSchema), StudentController.updateMyProfile);
router.put('/me/academics', authorizeRoles('STUDENT'), validate(updateAcademicsSchema), StudentController.updateMyAcademics);
router.patch('/me/academics', authorizeRoles('STUDENT'), validate(updateAcademicsSchema), StudentController.updateMyAcademics);
router.post('/me/photo', authorizeRoles('STUDENT'), uploadPhoto.single('photo'), StudentController.uploadPhoto);

// Directory access for CRPC and Department Coordinator
router.get('/', authorizeRoles('CRPC_COORDINATOR', 'DEPARTMENT_COORDINATOR'), StudentController.getAllStudents);
router.get('/:id', authorizeRoles('CRPC_COORDINATOR', 'DEPARTMENT_COORDINATOR', 'COMPANY_RECRUITER'), StudentController.getStudentById);

export default router;
