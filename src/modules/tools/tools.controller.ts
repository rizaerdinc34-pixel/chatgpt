import { Request, Response } from 'express';
import { ToolStatus } from '../../types/enums';
import { validateDto } from '../../utils/validation';
import { CreateToolDto } from './dto/create-tool.dto';
import { UpdateToolDto } from './dto/update-tool.dto';
import toolsService from './tools.service';

class ToolsController {
  async list(req: Request, res: Response) {
    const status = req.query.status as ToolStatus | undefined;
    const locationId = req.query.locationId as string | undefined;
    const tools = await toolsService.list({ status, locationId });
    res.json(tools);
  }

  async get(req: Request, res: Response) {
    const tool = await toolsService.findById(req.params.id);
    res.json(tool);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateToolDto, req.body);
    const tool = await toolsService.create(dto);
    res.status(201).json(tool);
  }

  async update(req: Request, res: Response) {
    const dto = await validateDto(UpdateToolDto, req.body);
    const tool = await toolsService.update(req.params.id, dto);
    res.json(tool);
  }
}

export const toolsController = new ToolsController();

export default toolsController;
