import { Injectable, NotFoundException, ForbiddenException, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Notification, NotificationType } from "./entities/notification.entity";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
    @Inject("MATH_SERVICE") private readonly client: ClientProxy
  ) {}

  async send(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    metadata?: Record<string, any>,
  ): Promise<Notification> {
    const notif = this.notifRepo.create({ userId, type, title, message, metadata });
    return this.notifRepo.save(notif);
  }

  async findMy(userId: string, page = 1, limit = 20) {

    this.client.emit("hello", "hello from backend3")

    const [data, total] = await this.notifRepo.findAndCount({
      where: { userId },
      order: { createdAt: "DESC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    const unreadCount = await this.notifRepo.count({
      where: { userId, isRead: false },
    });

    return {
      data,
      unreadCount,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // currentUser tipini any qildik, chunki u boshqa servisdan keladi
  async markAsRead(id: string, currentUser: any) {
    const notif = await this.notifRepo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException("Bildirishnoma topilmadi");
    if (notif.userId !== currentUser.id) throw new ForbiddenException("Ruxsat yo'q");

    notif.isRead = true;
    return this.notifRepo.save(notif);
  }

  async markAllAsRead(userId: string) {
    await this.notifRepo.update({ userId, isRead: false }, { isRead: true });
    return { success: true, message: "Barcha bildirishnomalar o'qildi" };
  }

  async remove(id: string, currentUser: any) {
    const notif = await this.notifRepo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException("Bildirishnoma topilmadi");
    if (notif.userId !== currentUser.id) throw new ForbiddenException("Ruxsat yo'q");

    await this.notifRepo.remove(notif);
    return { success: true, message: "Bildirishnoma o'chirildi" };
  }
}

function InjectModel(arg0: string): (target: typeof NotificationsService, propertyKey: undefined, parameterIndex: 1) => void {
  throw new Error("Function not implemented.");
}
