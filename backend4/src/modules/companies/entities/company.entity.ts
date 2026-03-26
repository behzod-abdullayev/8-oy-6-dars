import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

// Eslatma: Boshqa servislar (User, Location, Vacancy, Review) importlari o'chirildi!

export enum CompanySize {
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
  ENTERPRISE = "enterprise",
}

export enum CompanyType {
  PRIVATE = "private",
  STATE = "state",
  INTERNATIONAL = "international",
  STARTUP = "startup",
}

@Entity("companies")
export class Company {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ nullable: true })
  website: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: "enum", enum: CompanyType, default: CompanyType.PRIVATE })
  type: CompanyType;

  @Column({ type: "enum", enum: CompanySize, default: CompanySize.SMALL })
  size: CompanySize;

  @Column({ nullable: true })
  foundedYear: number;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: true })
  isActive: boolean;


  @Column({ name: "owner_id" })
  ownerId: string;

  @Column({ name: "location_id", nullable: true })
  locationId: string;


  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}