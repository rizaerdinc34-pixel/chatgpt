import { FindOneOptions } from 'typeorm';
import AppDataSource from '../../database/data-source';
import { Location, Movement, Tool, User, WorkOrder } from '../../database/entities';
import { MovementType, ToolStatus } from '../../types/enums';
import { AppError } from '../../utils/errors';
import realtimeGateway from '../../lib/realtime';
import { CreateMovementDto } from './dto/create-movement.dto';

class MovementsService {
  private movementRepo = AppDataSource.getRepository(Movement);

  async list(filters: { toolId?: string; workOrderId?: string; type?: MovementType } = {}) {
    const query = this.movementRepo
      .createQueryBuilder('movement')
      .leftJoinAndSelect('movement.tool', 'tool')
      .leftJoinAndSelect('movement.sourceLocation', 'sourceLocation')
      .leftJoinAndSelect('movement.targetLocation', 'targetLocation')
      .leftJoinAndSelect('movement.workOrder', 'workOrder')
      .leftJoinAndSelect('movement.operator', 'operator')
      .orderBy('movement.timestamp', 'DESC')
      .limit(200);

    if (filters.toolId) {
      query.andWhere('tool.id = :toolId', { toolId: filters.toolId });
    }

    if (filters.workOrderId) {
      query.andWhere('workOrder.id = :workOrderId', { workOrderId: filters.workOrderId });
    }

    if (filters.type) {
      query.andWhere('movement.type = :type', { type: filters.type });
    }

    return query.getMany();
  }

  async create(dto: CreateMovementDto, _actor: User) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const toolFindOptions: FindOneOptions<Tool> = {
        where: { id: dto.toolId },
        relations: ['location'],
      };

      if (AppDataSource.options.type !== 'sqlite') {
        toolFindOptions.lock = { mode: 'pessimistic_write' };
      }

      const tool = await queryRunner.manager.findOne(Tool, toolFindOptions);

      if (!tool) {
        throw new AppError('Tool not found', 404);
      }

      let sourceLocation: Location | null = null;
      if (dto.sourceLocationId) {
        sourceLocation = await queryRunner.manager.findOne(Location, {
          where: { id: dto.sourceLocationId },
        });
        if (!sourceLocation) {
          throw new AppError('Source location not found', 404);
        }
      } else {
        sourceLocation = tool.location ?? null;
      }

      let targetLocation: Location | null = null;
      if (dto.targetLocationId) {
        targetLocation = await queryRunner.manager.findOne(Location, {
          where: { id: dto.targetLocationId },
        });
        if (!targetLocation) {
          throw new AppError('Target location not found', 404);
        }
      }

      let workOrder: WorkOrder | null = null;
      if (dto.workOrderId) {
        workOrder = await queryRunner.manager.findOne(WorkOrder, {
          where: { id: dto.workOrderId },
        });
        if (!workOrder) {
          throw new AppError('Work order not found', 404);
        }
      }

      let operator: User | null = null;
      if (dto.operatorId) {
        operator = await queryRunner.manager.findOne(User, {
          where: { id: dto.operatorId },
          relations: ['role'],
        });
        if (!operator) {
          throw new AppError('Operator not found', 404);
        }
      }

      if ([MovementType.ISSUE, MovementType.RETURN].includes(dto.type)) {
        if (!workOrder) {
          throw new AppError('Work order is required for issue/return operations', 400);
        }
        if (!operator) {
          throw new AppError('Operator is required for issue/return operations', 400);
        }
      }

      if (dto.type === MovementType.TRANSFER && !targetLocation) {
        throw new AppError('Target location is required for transfers', 400);
      }

      switch (dto.type) {
        case MovementType.ISSUE: {
          if (tool.stockQuantity < dto.quantity) {
            throw new AppError('Insufficient stock for issue', 400);
          }
          tool.stockQuantity -= dto.quantity;
          tool.status = ToolStatus.ISSUED;
          if (targetLocation) {
            tool.location = targetLocation;
          }
          break;
        }
        case MovementType.RETURN:
        case MovementType.RECEIVE: {
          tool.stockQuantity += dto.quantity;
          tool.status = ToolStatus.AVAILABLE;
          if (targetLocation) {
            tool.location = targetLocation;
          }
          break;
        }
        case MovementType.TRANSFER: {
          if (!targetLocation) {
            throw new AppError('Target location must be provided', 400);
          }
          tool.location = targetLocation;
          break;
        }
        case MovementType.SCRAP: {
          if (tool.stockQuantity < dto.quantity) {
            throw new AppError('Cannot scrap more items than available in stock', 400);
          }
          tool.stockQuantity -= dto.quantity;
          if (tool.stockQuantity === 0) {
            tool.status = ToolStatus.SCRAPPED;
          }
          break;
        }
        case MovementType.SHARPENING_SEND: {
          tool.status = ToolStatus.IN_SHARPENING;
          break;
        }
        case MovementType.SHARPENING_RECEIVE: {
          tool.status = ToolStatus.AVAILABLE;
          if (targetLocation) {
            tool.location = targetLocation;
          }
          break;
        }
        default:
          break;
      }

      tool.lastTransactionAt = new Date();
      await queryRunner.manager.save(tool);

      const movement = queryRunner.manager.create(Movement, {
        tool,
        type: dto.type,
        quantity: dto.quantity,
        sourceLocation: sourceLocation ?? null,
        targetLocation: targetLocation ?? null,
        workOrder: workOrder ?? null,
        operator,
        note: dto.note,
      });

      const savedMovement = await queryRunner.manager.save(movement);
      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'movement.created', payload: savedMovement });
      realtimeGateway.emit({ type: 'tool.updated', payload: tool });

      return savedMovement;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

export const movementsService = new MovementsService();

export default movementsService;
