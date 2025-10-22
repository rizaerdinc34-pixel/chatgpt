import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import reservationsController from './reservations.controller';

const router = Router();

router.get('/', authenticate, (req, res) => reservationsController.list(req, res));
router.post(
  '/tool/:toolId',
  authenticate,
  requireRoles(RoleCode.CAM, RoleCode.ADMIN),
  (req, res) => reservationsController.create(req, res),
);
router.post(
  '/:id/cancel',
  authenticate,
  requireRoles(RoleCode.CAM, RoleCode.ADMIN),
  (req, res) => reservationsController.cancel(req, res),
);

export default router;
