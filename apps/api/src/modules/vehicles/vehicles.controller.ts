import { Body, Controller, Delete, Get, Param, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { CreateVehicleDto, VehiclesService } from './vehicles.service';

@Controller('vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}

  @Get()
  list(@Req() req: Request) {
    return this.vehiclesService.list((req.user as any).id);
  }

  @Post()
  create(@Req() req: Request, @Body() body: CreateVehicleDto) {
    return this.vehiclesService.create((req.user as any).id, body);
  }

  @Delete(':vehicleId')
  remove(@Req() req: Request, @Param('vehicleId') vehicleId: string) {
    return this.vehiclesService.remove((req.user as any).id, vehicleId);
  }
}
