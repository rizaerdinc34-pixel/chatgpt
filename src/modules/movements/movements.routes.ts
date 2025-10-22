import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import movementsController from './movements.controller';

const router = Router();

router.get('/', authenticate, (req, res) => movementsController.list(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  movementsController.create(req, res),
);

export default router;
