import { Router } from 'express';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import scrapController from './scrap.controller';

const router = Router();

router.get('/', authenticate, (req, res) => scrapController.list(req, res));
router.post('/', authenticate, requireRoles(RoleCode.ADMIN, RoleCode.TKMH), (req, res) =>
  scrapController.create(req, res),
);

export default router;
