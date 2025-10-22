import { Request, Response } from 'express';
import { SharpeningStatus } from '../../types/enums';
import { validateDto } from '../../utils/validation';
import { AuthenticatedRequest } from '../auth/auth.middleware';
import { ReceiveSharpeningDto } from './dto/receive-sharpening.dto';
import { SendSharpeningDto } from './dto/send-sharpening.dto';
import sharpeningService from './sharpening.service';

class SharpeningController {
  async list(req: Request, res: Response) {
    const status = req.query.status as SharpeningStatus | undefined;
    const sharpenings = await sharpeningService.list({ status });
    res.json(sharpenings);
  }

  async send(req: Request, res: Response) {
    const dto = await validateDto(SendSharpeningDto, req.body);
    const actor = (req as AuthenticatedRequest).user!;
    const sharpening = await sharpeningService.send(dto, actor);
    res.status(201).json(sharpening);
  }

  async receive(req: Request, res: Response) {
    const dto = await validateDto(ReceiveSharpeningDto, req.body);
    const actor = (req as AuthenticatedRequest).user!;
    const sharpening = await sharpeningService.receive(dto, actor);
    res.json(sharpening);
  }
}

export const sharpeningController = new SharpeningController();

export default sharpeningController;
