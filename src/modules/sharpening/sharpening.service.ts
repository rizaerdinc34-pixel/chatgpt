import AppDataSource from '../../database/data-source';
import { Movement, Sharpening, Tool, User, Vendor } from '../../database/entities';
import { MovementType, SharpeningStatus, ToolStatus } from '../../types/enums';
import { AppError } from '../../utils/errors';
import realtimeGateway from '../../lib/realtime';
import { SendSharpeningDto } from './dto/send-sharpening.dto';
import { ReceiveSharpeningDto } from './dto/receive-sharpening.dto';

class SharpeningService {
  private sharpeningRepo = AppDataSource.getRepository(Sharpening);

  async list(filters: { status?: SharpeningStatus } = {}) {
    return this.sharpeningRepo.find({
      where: filters.status ? { status: filters.status } : {},
      relations: ['tool', 'vendor'],
      order: { sentAt: 'DESC' },
      take: 200,
    });
  }

  async send(dto: SendSharpeningDto, actor: User) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tool = await queryRunner.manager.findOne(Tool, { where: { id: dto.toolId } });
      if (!tool) {
        throw new AppError('Tool not found', 404);
      }

      const vendor = dto.vendorId
        ? await queryRunner.manager.findOne(Vendor, { where: { id: dto.vendorId } })
        : null;

      const sharpening = queryRunner.manager.create(Sharpening, {
        tool,
        vendor,
        sentAt: new Date(dto.sentAt),
        expectedReturnAt: dto.expectedReturnAt ? new Date(dto.expectedReturnAt) : null,
        trackingNumber: dto.trackingNumber,
        cost: dto.cost,
        status: SharpeningStatus.SENT,
        note: dto.note,
      });

      const savedSharpening = await queryRunner.manager.save(sharpening);

      tool.status = ToolStatus.IN_SHARPENING;
      tool.lastTransactionAt = new Date();
      await queryRunner.manager.save(tool);

      const movement = queryRunner.manager.create(Movement, {
        tool,
        type: MovementType.SHARPENING_SEND,
        quantity: 0,
        operator: actor,
        note: dto.note,
      });
      await queryRunner.manager.save(movement);

      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'sharpening.sent', payload: savedSharpening });
      realtimeGateway.emit({ type: 'tool.updated', payload: tool });

      return savedSharpening;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async receive(dto: ReceiveSharpeningDto, actor: User) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const sharpening = await queryRunner.manager.findOne(Sharpening, {
        where: { id: dto.sharpeningId },
        relations: ['tool'],
      });

      if (!sharpening) {
        throw new AppError('Sharpening record not found', 404);
      }

      if (sharpening.status !== SharpeningStatus.SENT) {
        throw new AppError('Only sent sharpenings can be received', 400);
      }

      sharpening.status = SharpeningStatus.RETURNED;
      sharpening.returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      sharpening.cost = dto.cost ?? sharpening.cost;
      sharpening.note = dto.note ?? sharpening.note;

      await queryRunner.manager.save(sharpening);

      sharpening.tool.status = ToolStatus.AVAILABLE;
      sharpening.tool.lastTransactionAt = new Date();
      await queryRunner.manager.save(sharpening.tool);

      const movement = queryRunner.manager.create(Movement, {
        tool: sharpening.tool,
        type: MovementType.SHARPENING_RECEIVE,
        quantity: 0,
        operator: actor,
        note: dto.note,
      });
      await queryRunner.manager.save(movement);

      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'sharpening.received', payload: sharpening });
      realtimeGateway.emit({ type: 'tool.updated', payload: sharpening.tool });

      return sharpening;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

export const sharpeningService = new SharpeningService();

export default sharpeningService;
