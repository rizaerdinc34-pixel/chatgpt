import { Request, Response } from 'express';
import { ReservationStatus } from '../../types/enums';
import { validateDto } from '../../utils/validation';
import { AuthenticatedRequest } from '../auth/auth.middleware';
import { CancelReservationDto } from './dto/cancel-reservation.dto';
import { CreateReservationDto } from './dto/create-reservation.dto';
import reservationsService from './reservations.service';

class ReservationsController {
  async list(req: Request, res: Response) {
    const toolId = req.query.toolId as string | undefined;
    const status = req.query.status as ReservationStatus | undefined;
    const reservations = await reservationsService.list({ toolId, status });
    res.json(reservations);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateReservationDto, req.body);
    const actor = (req as AuthenticatedRequest).user!;
    const reservation = await reservationsService.create(req.params.toolId, dto, actor);
    res.status(201).json(reservation);
  }

  async cancel(req: Request, res: Response) {
    const dto = await validateDto(CancelReservationDto, req.body ?? {});
    const actor = (req as AuthenticatedRequest).user!;
    const reservation = await reservationsService.cancel(req.params.id, dto, actor);
    res.json(reservation);
  }
}

export const reservationsController = new ReservationsController();

export default reservationsController;
