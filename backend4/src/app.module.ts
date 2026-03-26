import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { CompaniesModule } from './modules/companies/companies.module';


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
      entities: [],
      autoLoadEntities: true,
       synchronize: true,
       database: "micro3",
       password: process.env.DB_PASSWORD
    }),
    CompaniesModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
