import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { AUTH_TOKEN_TTL, MIN_SECRET_LENGTH } from "./auth.constants";
import { AuthController } from "./auth.controller";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";

@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>("JWT_SECRET") ?? "";
        if (secret.length < MIN_SECRET_LENGTH) {
          throw new Error(
            "JWT_SECRET must be set in .env and be at least 32 characters"
          );
        }
        return {
          secret,
          signOptions: {
            expiresIn: AUTH_TOKEN_TTL,
            algorithm: "HS256" as const,
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AuthModule {}
