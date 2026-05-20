import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/http-exception.filter";
import { SuccessInterceptor } from "./common/interceptors/success.interceptor";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api/v1");
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new SuccessInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  const isDev = process.env.NODE_ENV !== "production";
  app.enableCors({
    origin: isDev
      ? (origin, callback) => {
          // Allow any localhost port in dev (e.g. 3000, 3002)
          if (!origin || /^https?:\/\/localhost(:\d+)?$/.test(origin)) {
            callback(null, true);
          } else {
            callback(null, false);
          }
        }
      : (process.env.CORS_ORIGIN?.split(",").map((o) => o.trim()) ?? []),
    credentials: true,
  });
  const port = process.env.API_PORT ?? 3001;
  await app.listen(port);
  console.log(`GarageIQ API listening on :${port}`);
}

bootstrap();
