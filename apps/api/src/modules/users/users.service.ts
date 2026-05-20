import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../db/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    return {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      profile_image_url: user.profileImageUrl,
      created_at: user.createdAt.toISOString(),
    };
  }

  async updateMe(userId: string, data: { full_name?: string; profile_image_url?: string }) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: data.full_name,
        profileImageUrl: data.profile_image_url,
      },
    });
    return {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      profile_image_url: user.profileImageUrl,
      created_at: user.createdAt.toISOString(),
    };
  }
}
