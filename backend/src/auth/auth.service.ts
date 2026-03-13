import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('邮箱已被注册');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash },
    });

    // 初始化默认口味偏好
    await this.prisma.userPreference.create({
      data: {
        userId: user.id,
        flavorTags: [
          { tag: '辣', weight: 3 },
          { tag: '酸', weight: 3 },
          { tag: '甜', weight: 3 },
          { tag: '咸', weight: 3 },
          { tag: '清淡', weight: 3 },
        ],
      },
    });

    return this.signToken(user.id, user.email);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('邮箱或密码错误');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('邮箱或密码错误');

    return this.signToken(user.id, user.email);
  }

  private signToken(userId: string, email: string) {
    const token = this.jwt.sign({ sub: userId, email });
    return { access_token: token, email };
  }
}
