import { Injectable, NotFoundException, ForbiddenException, ConflictException, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "./entities/company.entity";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @Inject("MATH_SERVICE") private readonly client: ClientProxy
  ) {}

  async create(dto: CreateCompanyDto, ownerId: string): Promise<Company> {
    const existing = await this.companyRepository.findOne({ where: { name: dto.name } });
    if (existing) throw new ConflictException("Bu nomli kompaniya allaqachon mavjud");

    const company = this.companyRepository.create({ ...dto, ownerId });
    return await this.companyRepository.save(company);
  }

  async findAll(): Promise<Company[]> {

    this.client.emit("hello", "hello from backend4")

    return await this.companyRepository.find({
      where: { isActive: true },
      order: { createdAt: "DESC" },
    });
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({ where: { id } });
    if (!company) throw new NotFoundException("Kompaniya topilmadi");
    return company;
  }

  async findMyCompanies(ownerId: string): Promise<Company[]> {
    return await this.companyRepository.find({
      where: { ownerId, isActive: true },
      order: { createdAt: "DESC" },
    });
  }

  async update(id: string, dto: UpdateCompanyDto, userId: string, logo?: string): Promise<Company> {
    const company = await this.findOne(id);
    if (company.ownerId !== userId) throw new ForbiddenException("Ruxsat yo'q");

    if (logo) company.logo = logo;
    Object.assign(company, dto);
    return await this.companyRepository.save(company);
  }

  async remove(id: string, userId: string): Promise<{ success: boolean; message: string }> {
    const company = await this.findOne(id);
    if (company.ownerId !== userId) throw new ForbiddenException("Ruxsat yo'q");

    company.isActive = false;
    await this.companyRepository.save(company);
    return { success: true, message: "Kompaniya muvaffaqiyatli o'chirildi" };
  }

  async verify(id: string): Promise<Company> {
    const company = await this.findOne(id);
    company.isVerified = true;
    return await this.companyRepository.save(company);
  }
}