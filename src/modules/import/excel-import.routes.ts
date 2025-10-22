import { Router } from 'express';
import multer from 'multer';
import { authenticate, requireRoles } from '../auth/auth.middleware';
import { RoleCode } from '../../types/enums';
import excelImportController from './excel-import.controller';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();

router.post(
  '/excel',
  authenticate,
  requireRoles(RoleCode.ADMIN),
  upload.single('file'),
  (req, res) => excelImportController.import(req, res),
);

export default router;
