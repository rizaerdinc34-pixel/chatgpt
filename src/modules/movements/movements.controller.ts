import { Request, Response } from 'express';
import { MovementType } from '../../types/enums';
import { validateDto } from '../../utils/validation';
import { AuthenticatedRequest } from '../auth/auth.middleware';
import { CreateMovementDto } from './dto/create-movement.dto';
import movementsService from './movements.service';

class MovementsController {
  async list(req: Request, res: Response) {
    const type = req.query.type as MovementType | undefined;
    const toolId = req.query.toolId as string | undefined;
    const workOrderId = req.query.workOrderId as string | undefined;
    const movements = await movementsService.list({ type, toolId, workOrderId });
    res.json(movements);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateMovementDto, req.body);
    const actor = (req as AuthenticatedRequest).user!;
    const movement = await movementsService.create(dto, actor);
    res.status(201).json(movement);
  }
}

export const movementsController = new MovementsController();

export default movementsController;
