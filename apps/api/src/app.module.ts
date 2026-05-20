import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { VehiclesModule } from "./modules/vehicles/vehicles.module";
import { GaragesModule } from "./modules/garages/garages.module";
import { SearchModule } from "./modules/search/search.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { FavoritesModule } from "./modules/favorites/favorites.module";
import { LeadsModule } from "./modules/leads/leads.module";
import { ChatModule } from "./modules/chat/chat.module";
import { HealthModule } from "./modules/health/health.module";
import { PrismaModule } from "./db/prisma.module";
import { JobsModule } from "./jobs/jobs.module";
import { envSchema } from "./config/env";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: (env) => envSchema.parse(env) }),
    PrismaModule,
    JobsModule,
    HealthModule,
    AuthModule,
    UsersModule,
    VehiclesModule,
    GaragesModule,
    SearchModule,
    ReviewsModule,
    FavoritesModule,
    LeadsModule,
    ChatModule,
  ],
})
export class AppModule {}
