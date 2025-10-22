import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import workOrdersController from './workorders.controller';

const router = Router();

router.get('/', authenticate, (req, res) => workOrdersController.list(req, res));
router.get('/:id', authenticate, (req, res) => workOrdersController.get(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  workOrdersController.create(req, res),
);
router.patch('/:id', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  workOrdersController.update(req, res),
);

export default router;
