import type { AppNotification } from "../types";
import { seedNotifications } from "../seed/notifications";

export interface NotificationRepository {
  listNotifications(): Promise<AppNotification[]>;
}

class SeededNotificationRepository implements NotificationRepository {
  async listNotifications() {
    return seedNotifications;
  }
}

export const notificationRepository: NotificationRepository = new SeededNotificationRepository();
