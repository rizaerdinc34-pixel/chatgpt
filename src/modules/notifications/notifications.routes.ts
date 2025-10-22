import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import notificationsController from './notifications.controller';

const router = Router();

router.get('/', authenticate, (req, res) => notificationsController.list(req, res));
router.post(
  '/:id/acknowledge',
  authenticate,
  requireRoles(RoleCode.ADMIN, RoleCode.TKMH),
  (req, res) => notificationsController.acknowledge(req, res),
);

export default router;
