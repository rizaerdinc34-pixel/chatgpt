import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import toolsController from './tools.controller';
import reservationsController from '../reservations/reservations.controller';

const router = Router();

router.get('/', authenticate, (req, res) => toolsController.list(req, res));
router.get('/:id', authenticate, (req, res) => toolsController.get(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  toolsController.create(req, res),
);
router.patch('/:id', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  toolsController.update(req, res),
);
router.post(
  '/:toolId/reserve',
  authenticate,
  requireRoles(RoleCode.CAM, RoleCode.ADMIN),
  (req, res) => reservationsController.create(req, res),
);

export default router;
