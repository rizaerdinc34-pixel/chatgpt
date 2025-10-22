import { Request, Response } from 'express';
import { validateDto } from '../../utils/validation';
import { CreateWorkOrderDto } from './dto/create-workorder.dto';
import { UpdateWorkOrderDto } from './dto/update-workorder.dto';
import workOrdersService from './workorders.service';

class WorkOrdersController {
  async list(_req: Request, res: Response) {
    const workOrders = await workOrdersService.list();
    res.json(workOrders);
  }

  async get(req: Request, res: Response) {
    const workOrder = await workOrdersService.findById(req.params.id);
    res.json(workOrder);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateWorkOrderDto, req.body);
    const workOrder = await workOrdersService.create(dto);
    res.status(201).json(workOrder);
  }

  async update(req: Request, res: Response) {
    const dto = await validateDto(UpdateWorkOrderDto, req.body);
    const workOrder = await workOrdersService.update(req.params.id, dto);
    res.json(workOrder);
  }
}

export const workOrdersController = new WorkOrdersController();

export default workOrdersController;
