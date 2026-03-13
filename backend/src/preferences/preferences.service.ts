import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface FlavorTag {
  tag: string;
  weight: number;
}

@Injectable()
export class PreferencesService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string) {
    return this.prisma.userPreference.findUnique({
      where: { userId },
    });
  }

  async update(userId: string, flavorTags: FlavorTag[]) {
    const flavorTagsJson = flavorTags as unknown as Prisma.InputJsonValue;
    return this.prisma.userPreference.upsert({
      where: { userId },
      update: { flavorTags: flavorTagsJson },
      create: { userId, flavorTags: flavorTagsJson },
    });
  }
}
