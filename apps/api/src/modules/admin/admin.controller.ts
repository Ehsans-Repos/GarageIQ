import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminGuard } from './admin.guard';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats')
  stats() {
    return this.adminService.getStats();
  }

  @Get('garages')
  listGarages() {
    return this.adminService.listGarages();
  }

  @Patch('garages/:id/image')
  updateImage(@Param('id') id: string, @Body() body: { image_url: string }) {
    return this.adminService.updateGarageImage(id, body.image_url);
  }

  @Patch('garages/:id/toggle-active')
  toggleActive(@Param('id') id: string) {
    return this.adminService.toggleGarageActive(id);
  }

  @Get('leads')
  recentLeads(@Query('limit') limit?: string) {
    return this.adminService.getRecentLeads(limit ? parseInt(limit) : 20);
  }

  @Post('garages')
  createGarage(@Body() body: {
    name: string;
    primary_category?: string;
    phone?: string;
    whatsapp?: string;
    image_url?: string;
    area?: string;
    emirate?: string;
  }) {
    return this.adminService.createGarage(body);
  }

  @Patch('garages/:id/place-id')
  setPlaceId(@Param('id') id: string, @Body() body: { place_id: string }) {
    return this.adminService.setGaragePlaceId(id, body.place_id);
  }

  @Patch('garages/:id')
  updateGarage(
    @Param('id') id: string,
    @Body() body: {
      name?: string;
      primary_category?: string;
      phone?: string;
      whatsapp?: string;
      image_url?: string;
      area?: string;
      emirate?: string;
      is_active?: boolean;
      is_verified?: boolean;
    },
  ) {
    return this.adminService.updateGarage(id, body);
  }
}
