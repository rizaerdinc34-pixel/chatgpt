import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import sharpeningController from './sharpening.controller';

const router = Router();

router.get('/', authenticate, (req, res) => sharpeningController.list(req, res));
router.post('/send', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  sharpeningController.send(req, res),
);
router.post('/receive', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  sharpeningController.receive(req, res),
);

export default router;
