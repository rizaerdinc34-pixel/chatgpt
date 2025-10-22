import AppDataSource from '../../database/data-source';
import {
  Movement,
  Scrap,
  Sharpening,
  Tool,
} from '../../database/entities';
import { MovementType } from '../../types/enums';

interface UsageFilters {
  from?: string;
  to?: string;
  toolId?: string;
  workOrderId?: string;
  operatorId?: string;
}

interface ScrapFilters {
  from?: string;
  to?: string;
  toolId?: string;
}

interface SharpeningFilters {
  vendorId?: string;
}

class ReportsService {
  private movementRepo = AppDataSource.getRepository(Movement);

  private toolRepo = AppDataSource.getRepository(Tool);

  private scrapRepo = AppDataSource.getRepository(Scrap);

  private sharpeningRepo = AppDataSource.getRepository(Sharpening);

  async inventory() {
    const tools = await this.toolRepo.find({ relations: ['location'], order: { code: 'ASC' } });
    return tools.map((tool) => ({
      id: tool.id,
      code: tool.code,
      name: tool.name,
      status: tool.status,
      stockQuantity: tool.stockQuantity,
      location: tool.location?.name ?? null,
      minStock: tool.minStock,
      criticalStock: tool.criticalStock,
      lastTransactionAt: tool.lastTransactionAt,
    }));
  }

  async usage(filters: UsageFilters) {
    const now = new Date();
    const start = filters.from ? new Date(filters.from) : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const end = filters.to ? new Date(filters.to) : now;

    const qb = this.movementRepo
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .leftJoin('movement.workOrder', 'workOrder')
      .leftJoin('movement.operator', 'operator')
      .select('tool.id', 'toolId')
      .addSelect('tool.code', 'toolCode')
      .addSelect('tool.name', 'toolName')
      .addSelect('workOrder.number', 'workOrderNumber')
      .addSelect('operator.fullName', 'operatorName')
      .addSelect(
        'SUM(CASE WHEN movement.type = :issue THEN movement.quantity ELSE 0 END)',
        'issuedQty',
      )
      .addSelect(
        'SUM(CASE WHEN movement.type = :returnType THEN movement.quantity ELSE 0 END)',
        'returnedQty',
      )
      .where('movement.timestamp BETWEEN :start AND :end', { start, end })
      .andWhere('movement.type IN (:...movementTypes)', {
        movementTypes: [MovementType.ISSUE, MovementType.RETURN],
      })
      .groupBy('tool.id')
      .addGroupBy('workOrder.number')
      .addGroupBy('operator.fullName');

    if (filters.toolId) {
      qb.andWhere('tool.id = :toolId', { toolId: filters.toolId });
    }

    if (filters.workOrderId) {
      qb.andWhere('workOrder.id = :workOrderId', { workOrderId: filters.workOrderId });
    }

    if (filters.operatorId) {
      qb.andWhere('operator.id = :operatorId', { operatorId: filters.operatorId });
    }

    qb.setParameters({ issue: MovementType.ISSUE, returnType: MovementType.RETURN });

    const raw = await qb.getRawMany();

    return raw.map((row) => ({
      toolId: row.toolId,
      toolCode: row.toolCode,
      toolName: row.toolName,
      workOrderNumber: row.workOrderNumber,
      operatorName: row.operatorName,
      issuedQuantity: Number(row.issuedQty ?? 0),
      returnedQuantity: Number(row.returnedQty ?? 0),
    }));
  }

  async scrap(filters: ScrapFilters) {
    const qb = this.scrapRepo
      .createQueryBuilder('scrap')
      .leftJoinAndSelect('scrap.tool', 'tool')
      .orderBy('scrap.date', 'DESC');

    if (filters.toolId) {
      qb.andWhere('tool.id = :toolId', { toolId: filters.toolId });
    }

    if (filters.from) {
      qb.andWhere('scrap.date >= :from', { from: filters.from });
    }

    if (filters.to) {
      qb.andWhere('scrap.date <= :to', { to: filters.to });
    }

    const records = await qb.getMany();

    const grouped = new Map<string, { reason: string; count: number }>();
    for (const record of records) {
      const key = record.reason;
      const current = grouped.get(key) ?? { reason: key, count: 0 };
      current.count += 1;
      grouped.set(key, current);
    }

    return {
      summary: Array.from(grouped.values()),
      records,
    };
  }

  async sharpening(filters: SharpeningFilters = {}) {
    const qb = this.sharpeningRepo
      .createQueryBuilder('sharpening')
      .leftJoinAndSelect('sharpening.tool', 'tool')
      .leftJoinAndSelect('sharpening.vendor', 'vendor');

    if (filters.vendorId) {
      qb.andWhere('vendor.id = :vendorId', { vendorId: filters.vendorId });
    }

    const records = await qb.getMany();

    const grouped = new Map<string, { vendorName: string | null; total: number; avgDays: number }>();

    for (const record of records) {
      if (!record.returnedAt || !record.sentAt) {
        continue;
      }
      const vendorName = record.vendor?.name ?? 'Unknown';
      const key = vendorName;
      const diffMs = record.returnedAt.getTime() - record.sentAt.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      const current = grouped.get(key) ?? { vendorName, total: 0, avgDays: 0 };
      current.avgDays = (current.avgDays * current.total + diffDays) / (current.total + 1);
      current.total += 1;
      grouped.set(key, current);
    }

    return {
      summary: Array.from(grouped.values()).map((item) => ({
        vendorName: item.vendorName,
        totalCompleted: item.total,
        averageDays: Number(item.avgDays.toFixed(2)),
      })),
      records,
    };
  }
}

export const reportsService = new ReportsService();

export default reportsService;
