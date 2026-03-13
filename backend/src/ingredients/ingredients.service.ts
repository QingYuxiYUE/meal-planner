import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';

@Injectable()
export class IngredientsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.ingredient.findMany({
      where: { userId },
      orderBy: [{ expiryDate: 'asc' }, { category: 'asc' }],
    });
  }

  async create(userId: string, dto: CreateIngredientDto) {
    return this.prisma.ingredient.create({
      data: {
        name: dto.name,
        category: dto.category,
        quantity: dto.quantity,
        unit: dto.unit,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        userId,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateIngredientDto) {
    await this.findOne(userId, id);
    return this.prisma.ingredient.update({
      where: { id },
      data: {
        ...dto,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.ingredient.delete({ where: { id } });
  }

  async deduct(userId: string, id: string, amount: number) {
    const ingredient = await this.findOne(userId, id);
    const newQty = Math.max(0, ingredient.quantity - amount);
    return this.prisma.ingredient.update({
      where: { id },
      data: { quantity: newQty },
    });
  }

  private async findOne(userId: string, id: string) {
    const ingredient = await this.prisma.ingredient.findFirst({
      where: { id, userId },
    });
    if (!ingredient) throw new NotFoundException('食材不存在');
    return ingredient;
  }
}
