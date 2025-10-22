import { FindOptionsWhere } from 'typeorm';
import AppDataSource from '../../database/data-source';
import {
  Movement,
  Notification,
  Reservation,
  Tool,
  User,
  WorkOrder,
} from '../../database/entities';
import { MovementType, NotificationType, ReservationStatus, ToolStatus } from '../../types/enums';
import { AppError } from '../../utils/errors';
import realtimeGateway from '../../lib/realtime';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { CancelReservationDto } from './dto/cancel-reservation.dto';

class ReservationsService {
  private reservationRepo = AppDataSource.getRepository(Reservation);

  async list(filters: { toolId?: string; status?: ReservationStatus } = {}) {
    const where: FindOptionsWhere<Reservation> = {};
    if (filters.toolId) {
      where.tool = { id: filters.toolId } as Tool;
    }
    if (filters.status) {
      where.status = filters.status;
    }
    return this.reservationRepo.find({
      where,
      order: { startTime: 'DESC' },
      relations: ['tool', 'createdBy', 'workOrder'],
      take: 200,
    });
  }

  async create(toolId: string, dto: CreateReservationDto, user: User) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
      throw new AppError('Invalid reservation time window', 400);
    }

    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tool = await queryRunner.manager.findOne(Tool, {
        where: { id: toolId },
        relations: ['location'],
      });
      if (!tool) {
        throw new AppError('Tool not found', 404);
      }

      const workOrder = dto.workOrderId
        ? await queryRunner.manager.findOne(WorkOrder, { where: { id: dto.workOrderId } })
        : null;

      const conflictQuery = queryRunner.manager
        .createQueryBuilder(Reservation, 'reservation')
        .where('reservation.toolId = :toolId', { toolId })
        .andWhere('reservation.status IN (:...statuses)', {
          statuses: [ReservationStatus.ACTIVE, ReservationStatus.COMPLETED],
        })
        .andWhere('reservation.startTime < :end AND reservation.endTime > :start', {
          start,
          end,
        });

      if (AppDataSource.options.type !== 'sqlite') {
        conflictQuery.setLock('pessimistic_read');
      }

      const conflicts = await conflictQuery.getMany();

      if (conflicts.length > 0) {
        const message = 'Reservation conflicts with an existing reservation.';
        const notificationRepo = queryRunner.manager.getRepository(Notification);
        const notification = notificationRepo.create({
          type: NotificationType.RESERVATION_CONFLICT,
          message,
          tool,
        });
        await notificationRepo.save(notification);

        const suggestions = conflicts.map((conflict) => ({
          startTime: conflict.endTime,
          endTime: new Date(conflict.endTime.getTime() + 60 * 60 * 1000),
        }));

        throw new AppError(message, 409, { conflicts, suggestions });
      }

      const reservation = queryRunner.manager.create(Reservation, {
        tool,
        createdBy: user,
        workOrder,
        startTime: start,
        endTime: end,
        note: dto.note,
      });

      const savedReservation = await queryRunner.manager.save(reservation);

      tool.status = ToolStatus.RESERVED;
      tool.lastTransactionAt = new Date();
      await queryRunner.manager.save(tool);

      const movement = queryRunner.manager.create(Movement, {
        tool,
        type: MovementType.RESERVE,
        quantity: 0,
        workOrder,
        operator: user,
        note: dto.note,
      });
      await queryRunner.manager.save(movement);

      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'reservation.created', payload: savedReservation });
      realtimeGateway.emit({ type: 'tool.updated', payload: tool });

      return savedReservation;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancel(reservationId: string, dto: CancelReservationDto, user: User) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const reservation = await queryRunner.manager.findOne(Reservation, {
        where: { id: reservationId },
        relations: ['tool', 'tool.reservations'],
      });

      if (!reservation) {
        throw new AppError('Reservation not found', 404);
      }

      if (reservation.status !== ReservationStatus.ACTIVE) {
        throw new AppError('Only active reservations can be cancelled', 400);
      }

      reservation.status = ReservationStatus.CANCELLED;
      reservation.note = dto.note ?? reservation.note;
      await queryRunner.manager.save(reservation);

      const movement = queryRunner.manager.create(Movement, {
        tool: reservation.tool,
        type: MovementType.RESERVE_CANCEL,
        quantity: 0,
        operator: user,
        note: dto.note,
      });
      await queryRunner.manager.save(movement);

      const activeReservations = reservation.tool.reservations.filter(
        (item) => item.id !== reservation.id && item.status === ReservationStatus.ACTIVE,
      );

      if (activeReservations.length === 0 && reservation.tool.status === ToolStatus.RESERVED) {
        reservation.tool.status = ToolStatus.AVAILABLE;
        await queryRunner.manager.save(reservation.tool);
      }

      await queryRunner.commitTransaction();

      realtimeGateway.emit({ type: 'reservation.cancelled', payload: reservation });
      realtimeGateway.emit({ type: 'tool.updated', payload: reservation.tool });

      return reservation;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

export const reservationsService = new ReservationsService();

export default reservationsService;
