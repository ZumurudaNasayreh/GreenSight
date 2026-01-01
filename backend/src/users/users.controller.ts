import { Body, Controller, Headers, Param, ParseIntPipe, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { UsersService } from "./users.service";
import { RegisterDto } from "./dtos/register.dto";
import { AuthRolesGuard } from '../guards/auth-roles.guard';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { VerifyCodeDto } from './dtos/verify-code.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import * as bcrypt from 'bcryptjs';
import multer from 'multer';
import * as fs from 'fs';

@Controller("api/users")
export class AuthController {
  constructor(private usersService: UsersService,

  ) { }


  @Post("auth/register")
  public register(@Body() body: RegisterDto) {
    return this.usersService.register(body)
  }

  @Post('auth/login')
  async login(@Body() body: { email: string; password: string }) {
    return this.usersService.login(body.email, body.password);
  }

  @Post('auth/forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.usersService.forgotPassword(dto.email);
    return { message: 'Code has been sent to your email' };
  }

  @Post('auth/verify-reset-code')
  verifyResetCode(@Body() dto: VerifyCodeDto) {
    return this.usersService.verifyResetCode(dto.email, dto.code);
  }

  @Post('auth/reset-password')
  async resetPassword(
    @Headers('authorization') authHeader: string,
    @Body('newPassword') newPassword: string,
  ) {
    const token = authHeader?.split(' ')[1];
    return this.usersService.resetPassword(token, newPassword);
  }

  @Post('auth/logout')
  async logout(@Body() body: { refreshToken: string }) {
    return this.usersService.logout(body.refreshToken);
  }

  @UseGuards(AuthRolesGuard)
  @Post('auth/refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    return this.usersService.refresh(body.refreshToken);
  }

  @UseGuards(AuthRolesGuard)
  @Post('auth/check-password')
  async checkPassword(
    @Body('userId') userId: number,
    @Body('password') password: string,
  ) {
    const result = await this.usersService.checkPassword(userId, password);
    return { valid: result };
  }

  @UseGuards(AuthRolesGuard)
  @UseInterceptors(FileInterceptor('img', { storage: multer.memoryStorage() }))
  @Post('auth/updateProfile/:id')
  async uploadItem(
    @Param('id', ParseIntPipe) userId: number,
    @Body() formData: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let data = { ...formData };
    const removeImg =
      formData.removeImg === 'true' || formData.removeImg === true;
    if (removeImg) {
      data.img = null;
      delete data.removeImg;
    } else if (file) {
      const folderPath = `./public/assets/user`;
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${folderPath}/${fileName}`;

      fs.writeFileSync(filePath, file.buffer);

      const imageUrl = `http://192.168.1.121:5000/assets/user/${fileName}`;

      data.img = imageUrl

    }

    if (data.password) {

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(data?.password, salt);

      data.password = hashedPassword;
    }
    return this.usersService.updateProfile(userId, data);
  }
}