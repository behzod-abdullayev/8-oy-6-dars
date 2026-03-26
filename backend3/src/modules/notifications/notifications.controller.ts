import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  UseGuards,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { NotificationsService } from "./notifications.service";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { CurrentUser } from "src/common/decorators/current-user.decorator";

@ApiTags("Notifications")
@ApiBearerAuth("JWT-auth")
@UseGuards(JwtAuthGuard)
@Controller("notifications")
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: "Mening bildirishnomalarim" })
  findMy(@CurrentUser() currentUser: any, @Query("page") page = 1, @Query("limit") limit = 20) {
    return this.notificationsService.findMy(currentUser.id, +page, +limit);
  }

  @Patch(":id/read")
  @ApiOperation({ summary: "Bildirishnomani o'qilgan deb belgilash" })
  markAsRead(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() currentUser: any) {
    return this.notificationsService.markAsRead(id, currentUser);
  }

  @Patch("read-all")
  @ApiOperation({ summary: "Hammasini o'qilgan deb belgilash" })
  markAllAsRead(@CurrentUser() currentUser: any) {
    return this.notificationsService.markAllAsRead(currentUser.id);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Bildirishnomani o'chirish" })
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() currentUser: any) {
    return this.notificationsService.remove(id, currentUser);
  }
}