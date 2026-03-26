import { Injectable, NotFoundException, ForbiddenException, BadRequestException, Logger, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Vacancy, VacancyStatus } from "./entities/vacancy.entity";
import { CreateVacancyDto } from "./dto/create-vacancy.dto";
import { UpdateVacancyDto } from "./dto/update-vacancy.dto";
import { FilterVacancyDto } from "./dto/filter-vacancy.dto";
import { Role } from "src/common/enums/role.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class VacanciesService {
  private readonly logger = new Logger(VacanciesService.name);

  constructor(
    @InjectRepository(Vacancy)
    private readonly vacancyRepo: Repository<Vacancy>,
    @Inject("MATH_SERVICE") private readonly client: ClientProxy,
  ) {}

  // 1. CREATE
  async create(dto: CreateVacancyDto, currentUser: any): Promise<Vacancy> {
    if (dto.salaryMin && dto.salaryMax && Number(dto.salaryMin) > Number(dto.salaryMax)) {
      throw new BadRequestException("Minimum maosh maksimumdan katta bo'lishi mumkin emas");
    }

    const vacancy = this.vacancyRepo.create({
      ...dto,
      postedById: currentUser.id,
      skillIds: dto.skillIds || [],
    });

    return await this.vacancyRepo.save(vacancy);
  }

  // 2. FIND ALL
  async findAll(filter: FilterVacancyDto) {

    this.client.emit("hello", "hello from backend5")

    const {
      search,
      jobType,
      experienceLevel,
      status,
      categoryId,
      locationId,
      companyId,
      salaryMin,
      salaryMax,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = filter;

    const qb = this.vacancyRepo.createQueryBuilder("vacancy");

    qb.andWhere("vacancy.status = :status", {
      status: status ?? VacancyStatus.ACTIVE,
    });

    if (search) {
      qb.andWhere("(LOWER(vacancy.title) LIKE :search OR LOWER(vacancy.description) LIKE :search)", {
        search: `%${search.toLowerCase()}%`,
      });
    }

    if (jobType) qb.andWhere("vacancy.jobType = :jobType", { jobType });
    if (experienceLevel) qb.andWhere("vacancy.experienceLevel = :experienceLevel", { experienceLevel });
    if (categoryId) qb.andWhere("vacancy.categoryId = :categoryId", { categoryId });
    if (locationId) qb.andWhere("vacancy.locationId = :locationId", { locationId });
    if (companyId) qb.andWhere("vacancy.companyId = :companyId", { companyId });
    if (salaryMin) qb.andWhere("vacancy.salaryMin >= :salaryMin", { salaryMin });
    if (salaryMax) qb.andWhere("vacancy.salaryMax <= :salaryMax", { salaryMax });

    const allowedSort = ["createdAt", "salaryMin", "salaryMax", "viewsCount", "title"];
    const safeSortBy = allowedSort.includes(sortBy) ? sortBy : "createdAt";

    qb.orderBy(`vacancy.${safeSortBy}`, sortOrder as any);
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // 3. FIND ONE
  async findOne(id: string): Promise<Vacancy> {
    const vacancy = await this.vacancyRepo.findOne({ where: { id } });
    if (!vacancy) throw new NotFoundException("Vakansiya topilmadi");

    await this.vacancyRepo.increment({ id }, "viewsCount", 1);
    vacancy.viewsCount += 1;
    return vacancy;
  }

  // 4. MY VACANCIES
  async findMyVacancies(userId: string, filter: FilterVacancyDto) {
    const { page = 1, limit = 10, status, search } = filter;

    const qb = this.vacancyRepo.createQueryBuilder("vacancy").where("vacancy.postedById = :userId", { userId });

    if (status) qb.andWhere("vacancy.status = :status", { status });
    if (search) {
      qb.andWhere("LOWER(vacancy.title) LIKE :search", {
        search: `%${search.toLowerCase()}%`,
      });
    }

    qb.orderBy("vacancy.createdAt", "DESC");
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // 5. UPDATE
  async update(id: string, dto: UpdateVacancyDto, currentUser: any): Promise<Vacancy> {
    const vacancy = await this.findOne(id);
    this.checkOwnership(vacancy, currentUser);

    const newMin = dto.salaryMin ?? vacancy.salaryMin;
    const newMax = dto.salaryMax ?? vacancy.salaryMax;

    if (newMin && newMax && Number(newMin) > Number(newMax)) {
      throw new BadRequestException("Minimum maosh maksimumdan katta bo'lishi mumkin emas");
    }

    Object.assign(vacancy, dto);
    return await this.vacancyRepo.save(vacancy);
  }

  // 6. CHANGE STATUS
  async changeStatus(id: string, status: VacancyStatus, currentUser: any): Promise<Vacancy> {
    const vacancy = await this.findOne(id);
    this.checkOwnership(vacancy, currentUser);
    vacancy.status = status;
    return await this.vacancyRepo.save(vacancy);
  }

  // 7. DELETE
  async remove(id: string, currentUser: any) {
    const vacancy = await this.findOne(id);
    this.checkOwnership(vacancy, currentUser);
    await this.vacancyRepo.remove(vacancy);
    return { success: true, message: "Vakansiya muvaffaqiyatli o'chirildi" };
  }

  // HELPERS
  private checkOwnership(vacancy: Vacancy, user: any): void {
    if (vacancy.postedById !== user.id && user.role !== Role.ADMIN) {
      throw new ForbiddenException("Bu vakansiyani o'zgartirish huquqingiz yo'q");
    }
  }
}
