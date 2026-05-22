import { Controller, Delete, Get, Param, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { FavoritesService } from './favorites.service';

@Controller('favorites')
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Get()
  list(@Req() req: Request) {
    const user = req.user as { id: string };
    return this.favoritesService.list(user.id);
  }

  @Post(':garageId')
  add(@Req() req: Request, @Param('garageId') garageId: string) {
    const user = req.user as { id: string };
    return this.favoritesService.add(user.id, garageId);
  }

  @Delete(':garageId')
  remove(@Req() req: Request, @Param('garageId') garageId: string) {
    const user = req.user as { id: string };
    return this.favoritesService.remove(user.id, garageId);
  }
}
