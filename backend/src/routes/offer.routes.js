import { Router } from 'express';
import { OfferController } from '../controllers/offer.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { issueOfferSchema, respondOfferSchema } from '../validators/offer.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', OfferController.getOffers);
router.post('/', authorizeRoles('COMPANY_RECRUITER'), validate(issueOfferSchema), OfferController.issueOffer);
router.post('/:id/respond', authorizeRoles('STUDENT'), validate(respondOfferSchema), OfferController.respondToOffer);
router.post('/:id/accept', authorizeRoles('STUDENT'), (req, res, next) => {
  req.body = { decision: 'ACCEPTED', reason: req.body?.reason || '' };
  return OfferController.respondToOffer(req, res, next);
});
router.post('/:id/decline', authorizeRoles('STUDENT'), (req, res, next) => {
  req.body = { decision: 'DECLINED', reason: req.body?.reason || '' };
  return OfferController.respondToOffer(req, res, next);
});
router.post('/:id/confirm', authorizeRoles('CRPC_COORDINATOR'), OfferController.confirmPlacement);

export default router;
