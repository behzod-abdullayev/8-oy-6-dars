import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

export enum NotificationType {
  APPLICATION_RECEIVED = "application_received",
  APPLICATION_STATUS = "application_status",
  VACANCY_MATCH = "vacancy_match",
  REVIEW_RECEIVED = "review_received",
  SYSTEM = "system",
}

@Entity("notifications")
export class Notification {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "enum", enum: NotificationType, default: NotificationType.SYSTEM })
  type: NotificationType;

  @Column()
  title: string;

  @Column({ type: "text" }) 
  message: string;

  @Column({ default: false })
  isRead: boolean;

  @Column({ type: "jsonb", nullable: true })
  metadata: Record<string, any>;

  @Column({ name: "user_id" })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;
}