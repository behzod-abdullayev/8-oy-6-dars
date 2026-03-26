import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { VacanciesService } from "./vacancies.service";
import { VacanciesController } from "./vacancies.controller";
import { Vacancy } from "./entities/vacancy.entity";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
  imports: [TypeOrmModule.forFeature([Vacancy]),
ClientsModule.register([
      {
        name: 'MATH_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          queue: 'hh_queue',
          queueOptions: {
            durable: false
          },
        },
      },
    ]),
  ],
  controllers: [VacanciesController],
  providers: [VacanciesService], 
  exports: [VacanciesService],
})
export class VacanciesModule {}
