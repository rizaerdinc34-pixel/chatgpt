import { Request, Response } from 'express';
import { validateDto } from '../../utils/validation';
import { AuthenticatedRequest } from '../auth/auth.middleware';
import { CreateScrapDto } from './dto/create-scrap.dto';
import scrapService from './scrap.service';

class ScrapController {
  async list(req: Request, res: Response) {
    const toolId = req.query.toolId as string | undefined;
    const scrap = await scrapService.list(toolId);
    res.json(scrap);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateScrapDto, req.body);
    const actor = (req as AuthenticatedRequest).user!;
    const scrapRecord = await scrapService.create(dto, actor);
    res.status(201).json(scrapRecord);
  }
}

export const scrapController = new ScrapController();

export default scrapController;
