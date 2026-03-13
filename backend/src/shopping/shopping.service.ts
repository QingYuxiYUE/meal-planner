import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface ShoppingItem {
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

@Injectable()
export class ShoppingService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.shoppingList.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, items: ShoppingItem[]) {
    return this.prisma.shoppingList.create({
      data: {
        userId,
        items: items as unknown as Prisma.InputJsonValue,
      },
    });
  }

  private async findOne(userId: string, id: string) {
    const list = await this.prisma.shoppingList.findFirst({
      where: { id, userId },
    });
    if (!list) throw new Error('购物清单不存在或无权限');
    return list;
  }

  async updateItems(userId: string, id: string, items: ShoppingItem[]) {
    await this.findOne(userId, id);
    return this.prisma.shoppingList.update({
      where: { id },
      data: { items: items as unknown as Prisma.InputJsonValue },
    });
  }

  async complete(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.shoppingList.update({
      where: { id },
      data: { isCompleted: true },
    });
  }
}
