import { Request, Response } from 'express';
import notificationsService from './notifications.service';

class NotificationsController {
  async list(req: Request, res: Response) {
    const acknowledged = req.query.acknowledged;
    const notifications = await notificationsService.list({
      acknowledged:
        typeof acknowledged === 'string' ? acknowledged === 'true' : undefined,
    });
    res.json(notifications);
  }

  async acknowledge(req: Request, res: Response) {
    const notification = await notificationsService.acknowledge(req.params.id);
    res.json(notification);
  }
}

export const notificationsController = new NotificationsController();

export default notificationsController;
