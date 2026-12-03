import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { createHash, timingSafeEqual } from "crypto";
import { MIN_SECRET_LENGTH } from "./auth.constants";

@Injectable()
export class AuthService {
  private readonly password: string;

  constructor(
    configService: ConfigService,
    private readonly jwtService: JwtService
  ) {
    const password = configService.get<string>("AUTH_PASSWORD") ?? "";
    if (password.length < MIN_SECRET_LENGTH) {
      throw new Error(
        "AUTH_PASSWORD must be set in .env and be at least 32 characters"
      );
    }
    this.password = password;
  }

  login(password: string): string {
    if (!this.passwordsMatch(password ?? "")) {
      throw new UnauthorizedException();
    }
    return this.jwtService.sign({ sub: "owner" });
  }

  private passwordsMatch(provided: string): boolean {
    const hash = (value: string) =>
      createHash("sha256").update(value, "utf8").digest();
    return timingSafeEqual(hash(provided), hash(this.password));
  }
}
