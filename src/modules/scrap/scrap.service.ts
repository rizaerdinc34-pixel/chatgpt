import AppDataSource from '../../database/data-source';
import { Movement, Scrap, Tool, User } from '../../database/entities';
import { MovementType, ToolStatus } from '../../types/enums';
import { AppError } from '../../utils/errors';
import realtimeGateway from '../../lib/realtime';
import { CreateScrapDto } from './dto/create-scrap.dto';

class ScrapService {
  private scrapRepo = AppDataSource.getRepository(Scrap);

  async list(toolId?: string) {
    const where = toolId ? { tool: { id: toolId } } : {};
    return this.scrapRepo.find({
      where,
      relations: ['tool'],
      order: { date: 'DESC' },
      take: 200,
    });
  }

  async create(dto: CreateScrapDto, actor: User) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tool = await queryRunner.manager.findOne(Tool, { where: { id: dto.toolId } });
      if (!tool) {
        throw new AppError('Tool not found', 404);
      }

      if (tool.stockQuantity < dto.quantity) {
        throw new AppError('Cannot scrap more items than available', 400);
      }

      tool.stockQuantity -= dto.quantity;
      tool.lastTransactionAt = new Date();
      if (tool.stockQuantity === 0) {
        tool.status = ToolStatus.SCRAPPED;
      }

      await queryRunner.manager.save(tool);

      const scrap = queryRunner.manager.create(Scrap, {
        tool,
        reason: dto.reason,
        note: dto.note,
        disposed: dto.disposed ?? false,
      });
      await queryRunner.manager.save(scrap);

      const movement = queryRunner.manager.create(Movement, {
        tool,
        type: MovementType.SCRAP,
        quantity: dto.quantity,
        operator: actor,
        note: dto.note,
      });
      await queryRunner.manager.save(movement);

      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'scrap.created', payload: scrap });
      realtimeGateway.emit({ type: 'tool.updated', payload: tool });

      return scrap;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

export const scrapService = new ScrapService();

export default scrapService;
