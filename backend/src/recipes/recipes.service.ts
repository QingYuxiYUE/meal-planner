import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

interface FlavorTag {
  tag: string;
  weight: number;
}

@Injectable()
export class RecipesService {
  private readonly logger = new Logger(RecipesService.name);

  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async recommend(userId: string) {
    // 1. 获取用户食材和偏好
    const [ingredients, preference] = await Promise.all([
      this.prisma.ingredient.findMany({
        where: { userId, quantity: { gt: 0 } },
      }),
      this.prisma.userPreference.findUnique({ where: { userId } }),
    ]);

    const ingredientNames = ingredients.map(i => i.name);
    const flavorTags = (preference?.flavorTags as unknown as FlavorTag[]) || [];

    // 2. 本地匹配
    const allRecipes = await this.prisma.recipe.findMany({
      include: { ingredients: true, steps: { orderBy: { stepNumber: 'asc' } } },
    });

    type ScoredRecipe = typeof allRecipes[0] & { score: number };
    const scored: ScoredRecipe[] = [];

    for (const recipe of allRecipes) {
      const recipeIngNames = recipe.ingredients.map(ri => ri.ingredientName);

      // 计算食材覆盖率
      const satisfied = recipeIngNames.filter(name =>
        ingredientNames.some(
          ing => ing.includes(name) || name.includes(ing)
        )
      ).length;

      if (recipeIngNames.length === 0) continue;
      const coverage = satisfied / recipeIngNames.length;
      if (coverage < 0.6) continue;

      // 口味匹配分
      const recipeTags = recipe.flavorTags as unknown as string[];
      const flavorScore = recipeTags.reduce((sum, tag) => {
        const pref = flavorTags.find(f => f.tag === tag);
        return sum + (pref ? pref.weight : 1);
      }, 0);

      // 新鲜度加分（快过期优先）
      const now = new Date();
      const freshnessScore = ingredients.reduce((sum, ing) => {
        if (!ing.expiryDate) return sum;
        const daysLeft = Math.ceil(
          (ing.expiryDate.getTime() - now.getTime()) / 86400000
        );
        if (
          daysLeft <= 3 &&
          recipeIngNames.some(n => n.includes(ing.name) || ing.name.includes(n))
        ) {
          return sum + (4 - Math.min(daysLeft, 3)) * 2;
        }
        return sum;
      }, 0);

      scored.push({ ...recipe, score: flavorScore + freshnessScore });
    }

    scored.sort((a, b) => b.score - a.score);
    const topLocal = scored.slice(0, 5);

    // 3. AI 兜底（本地结果 < 3 且有食材时触发）
    if (topLocal.length < 3 && ingredientNames.length > 0) {
      const aiRecipes = await this.ai.generateRecipes(
        ingredientNames,
        flavorTags,
        3 - topLocal.length,
      );

      for (const ar of aiRecipes) {
        try {
          const saved = await this.prisma.recipe.create({
            data: {
              name: ar.name,
              description: ar.description,
              cuisineType: ar.cuisineType,
              difficulty: ar.difficulty,
              cookTimeMinutes: ar.cookTimeMinutes,
              flavorTags: ar.flavorTags as unknown as Prisma.InputJsonValue,
              nutrition: ar.nutrition as unknown as Prisma.InputJsonValue,
              source: 'ai_generated',
              ingredients: {
                create: ar.ingredients.map(i => ({
                  ingredientName: i.name,
                  quantityRequired: i.quantity,
                  unit: i.unit,
                })),
              },
              steps: {
                create: ar.steps.map((s, idx) => ({
                  stepNumber: idx + 1,
                  description: s,
                })),
              },
            },
            include: {
              ingredients: true,
              steps: { orderBy: { stepNumber: 'asc' } },
            },
          });
          topLocal.push({ ...saved, score: 0 });
        } catch (err) {
          this.logger.warn('AI 菜谱写入数据库失败', err);
        }
      }
    }

    return topLocal;
  }

  async findOne(id: string) {
    return this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: true,
        steps: { orderBy: { stepNumber: 'asc' } },
      },
    });
  }

  async cook(userId: string, recipeId: string) {
    const recipe = await this.findOne(recipeId);
    if (!recipe) throw new Error('菜谱不存在');

    // 自动扣减用量
    const userIngredients = await this.prisma.ingredient.findMany({
      where: { userId },
    });

    for (const ri of recipe.ingredients) {
      const match = userIngredients.find(
        ui =>
          ui.name.includes(ri.ingredientName) ||
          ri.ingredientName.includes(ui.name)
      );
      if (match) {
        const newQty = Math.max(0, match.quantity - ri.quantityRequired);
        await this.prisma.ingredient.update({
          where: { id: match.id },
          data: { quantity: newQty },
        });
      }
    }

    // 记录历史
    return this.prisma.cookingHistory.create({
      data: { userId, recipeId },
      include: { recipe: true },
    });
  }
}
