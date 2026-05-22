import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async upsertFromAuth(params: {
    id: string;
    email: string | null;
    authProvider: string;
  }) {
    return this.prisma.user.upsert({
      where: { id: params.id },
      create: {
        id: params.id,
        email: params.email,
        auth_provider: params.authProvider,
        provider_user_id: params.id,
      },
      update: {
        ...(params.email ? { email: params.email } : {}),
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { vehicles: { orderBy: { created_at: 'desc' } } },
    });
    if (!user) throw new NotFoundException('User not found');
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      profile_image_url: user.profile_image_url,
      created_at: user.created_at,
      vehicles: user.vehicles,
    };
  }

  async updateMe(id: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.full_name !== undefined ? { full_name: dto.full_name } : {}),
        ...(dto.profile_image_url !== undefined
          ? { profile_image_url: dto.profile_image_url }
          : {}),
      },
    });
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      profile_image_url: user.profile_image_url,
    };
  }
}
