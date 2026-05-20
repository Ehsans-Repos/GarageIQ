import { Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";
import { FavoritesService } from "./favorites.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  @Get("favorites")
  list(@CurrentUser() user: JwtPayload) {
    return this.favorites.list(user.sub);
  }

  @Post("garages/:id/favorite")
  add(@CurrentUser() user: JwtPayload, @Param("id") garageId: string) {
    return this.favorites.add(user.sub, garageId);
  }

  @Delete("garages/:id/favorite")
  remove(@CurrentUser() user: JwtPayload, @Param("id") garageId: string) {
    return this.favorites.remove(user.sub, garageId);
  }
}
