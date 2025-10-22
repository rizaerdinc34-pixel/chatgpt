import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import locationsController from './locations.controller';

const router = Router();

router.get('/', authenticate, (req, res) => locationsController.list(req, res));
router.get('/:id', authenticate, (req, res) => locationsController.get(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  locationsController.create(req, res),
);
router.patch('/:id', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  locationsController.update(req, res),
);

export default router;
