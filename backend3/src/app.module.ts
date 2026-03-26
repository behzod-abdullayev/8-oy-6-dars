import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { NotificationsModule } from './modules/notifications/notifications.module';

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
      database: "micro2",
      password: process.env.DB_PASSWORD
    }),
    NotificationsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
