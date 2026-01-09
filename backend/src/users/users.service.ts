import { BadRequestException, Injectable, NotFoundException, Res, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from "./dtos/register.dto";
import { JWTPayloadType, LoginData, RegisterData } from "../utils/types";
import crypto from "crypto";
import { User } from './user.entity';
import { RefreshToken } from './refresh_token.entity';
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as nodemailer from 'nodemailer';
import { PasswordResetCode } from './password-reset-code.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(RefreshToken) private readonly refreshTokenRpository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetCode) private readonly resetCodeRepository: Repository<PasswordResetCode>,
    private jwtService: JwtService,
  ) { }

  public async register(registerDto: RegisterDto): Promise<RegisterData> {
    const { email, password, userName } = registerDto;


    const userFromDb = await this.usersRepository.findOne({ where: { email } });
    if (userFromDb) throw new BadRequestException("User already exists");

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);


    let newUser = this.usersRepository.create({
      email,
      userName,
      password: hashedPassword,
    });
    newUser = await this.usersRepository.save(newUser);

    const refreshToken = this.generateRefreshToken();

    const refreshToken_db = await this.refreshTokenRpository.create({
      token: refreshToken,
      user: newUser,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    await this.refreshTokenRpository.save(refreshToken_db);

    const accessToken = await this.generateJWT({ id: newUser.id, email: newUser.email });
    return { user: { id: newUser.id, userName: newUser.userName, email: newUser.email, isAdmin: newUser.isAdmin }, accessToken, refreshToken };
  }

  async login(email: string, password: string): Promise<LoginData> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new UnauthorizedException('Wrong email or password');
    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) throw new UnauthorizedException('Wrong email or password');

    const accessToken = await this.generateJWT({ id: user.id, email: user.email });
    const refreshToken = this.generateRefreshToken();

    const refreshToken_db = await this.refreshTokenRpository.create({
      token: refreshToken,
      user: user,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    await this.refreshTokenRpository.save(refreshToken_db);

    const { password: _, ...safeUser } = user;

    return { user: safeUser, accessToken, refreshToken };

  }

  async logout(refreshToken: string) {
    await this.refreshTokenRpository.delete({ token: refreshToken });
    return { message: 'Logged out successfully' };
  }

  async refresh(refreshToken: string) {
    const dbToken = await this.refreshTokenRpository.findOne({
      where: { token: refreshToken },
      relations: ['user']
    });

    if (!dbToken) {
      throw new UnauthorizedException({
        error: "INVALID_REFRESH_TOKEN",
        message: "Invalid refresh token"
      });
    }

    if (dbToken.expiresAt < new Date()) {

      await this.refreshTokenRpository.delete({ token: refreshToken });

      throw new UnauthorizedException({
        error: "REFRESH_TOKEN_EXPIRED",
        message: "Refresh token expired, please login again"
      });
    }

    const newAccessToken = this.jwtService.sign(
      { id: dbToken.user.id, email: dbToken.user.email },
      { expiresIn: "15m" }
    );

    return {
      accessToken: newAccessToken,
      refreshToken: dbToken.token
    };
  }

  public async getCurrentUser(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  public async forgotPassword(email: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new BadRequestException('Email not found');

    const lastRequest = await this.resetCodeRepository.findOne({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' }
    });

    const TWO_MINUTES = 2 * 60 * 1000; // 120,000 ms

    if (lastRequest) {
      const now = new Date();
      const last = new Date(lastRequest.createdAt);
      const diffMs = now.getTime() - last.getTime();

      if (diffMs < TWO_MINUTES) {
        const remainingMs = TWO_MINUTES - diffMs;
        const remainingSec = Math.floor(remainingMs / 1000);
        const minutes = Math.floor(remainingSec / 60);
        const seconds = remainingSec % 60;

        throw new BadRequestException(
          `You can request a new code after ${minutes}:${seconds
            .toString()
            .padStart(2, '0')} minutes`,
        );
      }
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: "greensight2026@gmail.com",
        pass: "njvq wttr iiax zorh",
      },
    });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const createdAt = new Date(Date.now()); // now
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 mins
    await this.resetCodeRepository.delete({ user: { id: user.id } });
    await this.resetCodeRepository.save({
      user,
      code,
      createdAt,
      expiresAt,
    });


    await transporter.sendMail({
      from: '"PlantWise" <no-reply@plantwise.com>',
      to: user.email,
      subject: "Reset Your Password",
      html: `
        <p>Hello ${user.userName},</p>
        <p>The code to reset your password is ${code}</p>
      `,
    });

    return true
  }

  async verifyResetCode(email: string, code: string): Promise<{ resetToken: string }> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new BadRequestException('Email not found');

    const record = await this.resetCodeRepository.findOne({
      where: { user: { id: user.id }, code },
    });

    if (!record) throw new BadRequestException('Invalid code');
    if (record.expiresAt < new Date()) throw new BadRequestException('Code expired');

    const resetToken = this.jwtService.sign(
      { userId: user.id },
      { expiresIn: '2m' } // صالح 2 دقائق
    );

    return { resetToken };
  }

  async resetPassword(resetToken: string, newPassword: string): Promise<boolean> {

    let payload: any;
    try {
      payload = this.jwtService.verify(resetToken);
    } catch (e) {
      throw new BadRequestException('Invalid or expired token');
    }

    const user = await this.usersRepository.findOne({ where: { id: payload.userId } });
    if (!user) throw new BadRequestException('User not found');

    // Hash password
    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await this.usersRepository.save(user);

    // حذف أي كود باقٍ لهذا المستخدم
    await this.resetCodeRepository.delete({ user: { id: user.id } });

    return true;
  }

  async checkPassword(userId: number, password: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'password'],
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    return isMatch;
  }

  async updateProfile(user_id: number, data): Promise<boolean> {
    const user = await this.usersRepository.findOne({
      where: { id: user_id },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    const shouldDeleteOldImg =
      'img' in data && user.img && user.img !== data.img;

    const email = data.email;
    if (email && email !== user.email) {
      const exists = await this.usersRepository.findOne({
        where: { email },
      });
      if (exists) {
        throw new BadRequestException("email already exists");
      }
    }

    const result = await this.usersRepository.update(user_id, data);

    if (result.affected === 0) {
      throw new NotFoundException("User not found");
    }

    if (shouldDeleteOldImg) {
      this.deleteImageIfExists(user.img);
    }

    return true;
  }

  private deleteImageIfExists(imageUrl: string) {
    if (!imageUrl) return;

    const fileName = imageUrl.split('/').pop();
    const filePath = path.join(
      process.cwd(),
      'public/assets/user',
      fileName!,
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }



























  private generateJWT(payload: JWTPayloadType): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  private generateRefreshToken() {
    return crypto.randomBytes(40).toString("hex");
  }
}
