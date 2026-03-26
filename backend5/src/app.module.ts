import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { VacanciesModule } from './modules/vacancies/vacancies.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 5432,
      username: "postgres",
      database: "micro4",
      synchronize: true,
      autoLoadEntities: true,
      entities: [],
      password: process.env.DB_PASSWORD
    }),
    VacanciesModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
