import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

// Enumlarni o'z joyida qoldiring
export enum JobType {
  FULL_TIME = "full_time",
  PART_TIME = "part_time",
  REMOTE = "remote",
  HYBRID = "hybrid",
  INTERNSHIP = "internship",
  CONTRACT = "contract",
}
export enum ExperienceLevel {
  JUNIOR = "junior",
  MIDDLE = "middle",
  SENIOR = "senior",
  LEAD = "lead",
  NO_EXPERIENCE = "no_experience",
}
export enum VacancyStatus {
  ACTIVE = "active",
  CLOSED = "closed",
  DRAFT = "draft",
  ARCHIVED = "archived",
}
export enum SalaryType {
  MONTHLY = "monthly",
  HOURLY = "hourly",
  FIXED = "fixed",
}

@Entity("vacancies")
export class Vacancy {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column()
  title: string;

  @Column({ type: "text" })
  description: string;

  @Column({ type: "text", nullable: true }) requirements: string;
  @Column({ type: "text", nullable: true }) responsibilities: string;
  @Column({ type: "text", nullable: true }) benefits: string;

  @Column({ type: "decimal", precision: 12, scale: 2, nullable: true }) salaryMin: number;
  @Column({ type: "decimal", precision: 12, scale: 2, nullable: true }) salaryMax: number;
  @Column({ type: "varchar", default: "UZS" }) currency: string;

  @Column({ type: "enum", enum: SalaryType, default: SalaryType.MONTHLY }) salaryType: SalaryType;
  @Column({ default: false }) salaryNegotiable: boolean;
  @Column({ type: "enum", enum: JobType, default: JobType.FULL_TIME }) jobType: JobType;
  @Column({ type: "enum", enum: ExperienceLevel, default: ExperienceLevel.JUNIOR }) experienceLevel: ExperienceLevel;
  @Column({ type: "enum", enum: VacancyStatus, default: VacancyStatus.ACTIVE }) status: VacancyStatus;

  @Column({ default: 0 }) viewsCount: number;
  @Column({ nullable: true }) deadline: Date;

  // --- RELATIONLAR O'RNIGA FAQAT ID-LAR ---
  @Column({ name: "company_id" })
  companyId: string;

  @Column({ name: "posted_by" })
  postedById: string;

  @Column({ name: "location_id", nullable: true })
  locationId: string;

  @Column({ name: "category_id", nullable: true })
  categoryId: string;

  @Column({ type: "simple-array", nullable: true })
  skillIds: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
