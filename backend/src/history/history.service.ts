import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HistoryService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.cookingHistory.findMany({
      where: { userId },
      include: { recipe: true },
      orderBy: { cookedAt: 'desc' },
      take: 50,
    });
  }

  async getStats(userId: string) {
    const histories = await this.prisma.cookingHistory.findMany({
      where: { userId },
      include: { recipe: true },
    });

    const totalCalories = histories.reduce((sum, h) => {
      const nutrition = h.recipe.nutrition as Record<string, number>;
      return sum + (nutrition?.calories || 0);
    }, 0);

    return {
      totalCooked: histories.length,
      totalCalories,
      avgCaloriesPerMeal:
        histories.length > 0
          ? Math.round(totalCalories / histories.length)
          : 0,
      recentRecipes: histories.slice(0, 5).map(h => h.recipe.name),
    };
  }
}
