import AppDataSource from '../../database/data-source';
import { WorkOrder } from '../../database/entities';
import { AppError } from '../../utils/errors';
import { CreateWorkOrderDto } from './dto/create-workorder.dto';
import { UpdateWorkOrderDto } from './dto/update-workorder.dto';

class WorkOrdersService {
  private workOrderRepo = AppDataSource.getRepository(WorkOrder);

  async list() {
    return this.workOrderRepo.find({ order: { plannedDate: 'DESC', number: 'ASC' }, take: 200 });
  }

  async findById(id: string) {
    const workOrder = await this.workOrderRepo.findOne({ where: { id } });
    if (!workOrder) {
      throw new AppError('Work order not found', 404);
    }
    return workOrder;
  }

  async create(dto: CreateWorkOrderDto) {
    const existing = await this.workOrderRepo.findOne({ where: { number: dto.number } });
    if (existing) {
      throw new AppError('Work order number already exists', 409);
    }
    const workOrder = this.workOrderRepo.create(dto);
    return this.workOrderRepo.save(workOrder);
  }

  async update(id: string, dto: UpdateWorkOrderDto) {
    const workOrder = await this.findById(id);
    Object.assign(workOrder, dto);
    return this.workOrderRepo.save(workOrder);
  }
}

export const workOrdersService = new WorkOrdersService();

export default workOrdersService;
