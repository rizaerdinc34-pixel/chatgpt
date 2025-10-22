import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import toolsRoutes from '../modules/tools/tools.routes';
import locationsRoutes from '../modules/locations/locations.routes';
import workOrdersRoutes from '../modules/workorders/workorders.routes';
import movementsRoutes from '../modules/movements/movements.routes';
import reservationsRoutes from '../modules/reservations/reservations.routes';
import scrapRoutes from '../modules/scrap/scrap.routes';
import sharpeningRoutes from '../modules/sharpening/sharpening.routes';
import vendorsRoutes from '../modules/vendors/vendors.routes';
import notificationsRoutes from '../modules/notifications/notifications.routes';
import reportsRoutes from '../modules/reports/reports.routes';
import excelImportRoutes from '../modules/import/excel-import.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tools', toolsRoutes);
router.use('/locations', locationsRoutes);
router.use('/workorders', workOrdersRoutes);
router.use('/movements', movementsRoutes);
router.use('/reservations', reservationsRoutes);
router.use('/scrap', scrapRoutes);
router.use('/sharpening', sharpeningRoutes);
router.use('/vendors', vendorsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/reports', reportsRoutes);
router.use('/import', excelImportRoutes);

export default router;
