import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware';
import reportsController from './reports.controller';

const router = Router();

router.get('/inventory', authenticate, (req, res) => reportsController.inventory(req, res));
router.get('/usage', authenticate, (req, res) => reportsController.usage(req, res));
router.get('/scrap', authenticate, (req, res) => reportsController.scrap(req, res));
router.get('/sharpening', authenticate, (req, res) => reportsController.sharpening(req, res));

export default router;
