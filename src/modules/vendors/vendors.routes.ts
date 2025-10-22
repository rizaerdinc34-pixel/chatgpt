import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import vendorsController from './vendors.controller';

const router = Router();

router.get('/', authenticate, (req, res) => vendorsController.list(req, res));
router.get('/:id', authenticate, (req, res) => vendorsController.get(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  vendorsController.create(req, res),
);
router.patch('/:id', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  vendorsController.update(req, res),
);

export default router;
