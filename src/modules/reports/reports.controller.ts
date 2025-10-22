import { Request, Response } from 'express';
import reportsService from './reports.service';

class ReportsController {
  async inventory(_req: Request, res: Response) {
    const data = await reportsService.inventory();
    res.json(data);
  }

  async usage(req: Request, res: Response) {
    const data = await reportsService.usage({
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
      toolId: req.query.toolId as string | undefined,
      workOrderId: req.query.workOrderId as string | undefined,
      operatorId: req.query.operatorId as string | undefined,
    });
    res.json(data);
  }

  async scrap(req: Request, res: Response) {
    const data = await reportsService.scrap({
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
      toolId: req.query.toolId as string | undefined,
    });
    res.json(data);
  }

  async sharpening(req: Request, res: Response) {
    const data = await reportsService.sharpening({
      vendorId: req.query.vendorId as string | undefined,
    });
    res.json(data);
  }
}

export const reportsController = new ReportsController();

export default reportsController;
