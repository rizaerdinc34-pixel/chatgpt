import AppDataSource from '../../database/data-source';
import { Notification } from '../../database/entities';
import { AppError } from '../../utils/errors';

class NotificationsService {
  private notificationRepo = AppDataSource.getRepository(Notification);

  async list(options: { acknowledged?: boolean } = {}) {
    const where =
      typeof options.acknowledged === 'boolean'
        ? { acknowledged: options.acknowledged }
        : {};
    return this.notificationRepo.find({
      where,
      order: { createdAt: 'DESC' },
      take: 200,
      relations: ['tool'],
    });
  }

  async acknowledge(id: string) {
    const notification = await this.notificationRepo.findOne({ where: { id } });
    if (!notification) {
      throw new AppError('Notification not found', 404);
    }
    notification.acknowledged = true;
    return this.notificationRepo.save(notification);
  }
}

export const notificationsService = new NotificationsService();

export default notificationsService;
