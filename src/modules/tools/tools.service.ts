import AppDataSource from '../../database/data-source';
import { Location, Notification, Tool } from '../../database/entities';
import { NotificationType, ToolStatus } from '../../types/enums';
import { AppError } from '../../utils/errors';
import { CreateToolDto } from './dto/create-tool.dto';
import { UpdateToolDto } from './dto/update-tool.dto';
import realtimeGateway from '../../lib/realtime';

class ToolsService {
  private toolRepo = AppDataSource.getRepository(Tool);

  private locationRepo = AppDataSource.getRepository(Location);

  private notificationRepo = AppDataSource.getRepository(Notification);

  async list(options: { status?: ToolStatus; locationId?: string } = {}) {
    const query = this.toolRepo
      .createQueryBuilder('tool')
      .leftJoinAndSelect('tool.location', 'location');

    if (options.status) {
      query.andWhere('tool.status = :status', { status: options.status });
    }

    if (options.locationId) {
      query.andWhere('location.id = :locationId', { locationId: options.locationId });
    }

    return query.orderBy('tool.code', 'ASC').getMany();
  }

  async findById(id: string) {
    const tool = await this.toolRepo.findOne({
      where: { id },
      relations: ['location'],
    });

    if (!tool) {
      throw new AppError('Tool not found', 404);
    }

    return tool;
  }

  async create(dto: CreateToolDto) {
    const existing = await this.toolRepo.findOne({ where: { code: dto.code } });
    if (existing) {
      throw new AppError('Tool code already exists', 409);
    }

    let location: Location | null = null;
    if (dto.locationId) {
      location = await this.locationRepo.findOne({ where: { id: dto.locationId } });
      if (!location) {
        throw new AppError('Location not found', 404);
      }
    }

    const { locationId: _locationId, ...rest } = dto;

    const tool = this.toolRepo.create({
      ...rest,
      location: location ?? undefined,
    });

    const saved = await this.toolRepo.save(tool);
    const fullTool = await this.findById(saved.id);
    await this.checkStockThreshold(fullTool);
    realtimeGateway.emit({ type: 'tool.created', payload: fullTool });
    return fullTool;
  }

  async update(id: string, dto: UpdateToolDto) {
    const tool = await this.findById(id);

    let location: Location | null | undefined;
    if (typeof dto.locationId !== 'undefined') {
      if (dto.locationId) {
        location = await this.locationRepo.findOne({ where: { id: dto.locationId } });
        if (!location) {
          throw new AppError('Location not found', 404);
        }
      } else {
        location = null;
      }
      tool.location = location ?? null;
    }

    const { locationId: _locationId, ...rest } = dto;
    Object.assign(tool, rest);

    const saved = await this.toolRepo.save(tool);
    await this.checkStockThreshold(saved);
    realtimeGateway.emit({ type: 'tool.updated', payload: saved });
    return saved;
  }

  async adjustStock(toolId: string, delta: number) {
    const tool = await this.findById(toolId);
    tool.stockQuantity += delta;
    if (tool.stockQuantity < 0) {
      throw new AppError('Stock quantity cannot be negative', 400);
    }
    const saved = await this.toolRepo.save(tool);
    await this.checkStockThreshold(saved);
    return saved;
  }

  private async checkStockThreshold(tool: Tool) {
    let notificationType: NotificationType | null = null;
    if (tool.stockQuantity <= tool.criticalStock) {
      notificationType = NotificationType.STOCK_CRITICAL;
    } else if (tool.stockQuantity <= tool.minStock) {
      notificationType = NotificationType.STOCK_LOW;
    }

    if (notificationType) {
      const notification = this.notificationRepo.create({
        type: notificationType,
        message: `Tool ${tool.code} stock level is ${tool.stockQuantity}`,
        tool,
      });
      await this.notificationRepo.save(notification);
      realtimeGateway.emit({ type: 'notification.created', payload: notification });
    }
  }
}

export const toolsService = new ToolsService();

export default toolsService;
