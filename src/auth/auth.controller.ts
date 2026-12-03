import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
} from "@nestjs/common";
import { Response } from "express";
import {
  AUTH_COOKIE_MAX_AGE_MS,
  AUTH_COOKIE_NAME,
} from "./auth.constants";
import { AuthService } from "./auth.service";
import { Public } from "./public.decorator";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("login")
  @HttpCode(200)
  login(
    @Body() body: { password?: string },
    @Res({ passthrough: true }) response: Response
  ): { ok: true } {
    const token = this.authService.login(body?.password ?? "");
    response.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
    return { ok: true };
  }

  @Get("me")
  me(): { ok: true } {
    return { ok: true };
  }
}
