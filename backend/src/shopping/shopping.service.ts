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

  async updateItems(id: string, items: ShoppingItem[]) {
    return this.prisma.shoppingList.update({
      where: { id },
      data: { items: items as unknown as Prisma.InputJsonValue },
    });
  }

  async complete(id: string) {
    return this.prisma.shoppingList.update({
      where: { id },
      data: { isCompleted: true },
    });
  }
}
