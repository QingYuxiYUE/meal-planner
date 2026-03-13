import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface AIRecipe {
  name: string;
  description: string;
  cuisineType: string;
  difficulty: string;
  cookTimeMinutes: number;
  flavorTags: string[];
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  steps: string[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client: Anthropic;

  constructor(private config: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.config.get<string>('ANTHROPIC_API_KEY', ''),
    });
  }

  async generateRecipes(
    ingredientNames: string[],
    flavorTags: Array<{ tag: string; weight: number }>,
    count = 3,
  ): Promise<AIRecipe[]> {
    const topFlavors = flavorTags
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3)
      .map(f => f.tag)
      .join('、');

    const prompt = `你是一个专业的中式家常菜厨师。请根据以下食材和口味偏好，推荐${count}道菜谱。

可用食材：${ingredientNames.join('、')}
口味偏好（按喜好排序）：${topFlavors}

请以严格的 JSON 数组格式返回，不要有任何其他文字，格式如下：
[
  {
    "name": "菜名",
    "description": "简短描述",
    "cuisineType": "菜系",
    "difficulty": "简单",
    "cookTimeMinutes": 20,
    "flavorTags": ["口味标签"],
    "nutrition": {"calories": 200, "protein": 15, "carbs": 10, "fat": 8},
    "ingredients": [{"name": "食材名", "quantity": 2, "unit": "个"}],
    "steps": ["步骤1", "步骤2"]
  }
]`;

    try {
      const message = await this.client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      });

      const content = message.content[0];
      if (content.type !== 'text') return [];

      // 提取 JSON（可能被 markdown 包裹）
      const text = content.text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];

      const recipes: AIRecipe[] = JSON.parse(jsonMatch[0]);
      return Array.isArray(recipes) ? recipes : [];
    } catch (error) {
      this.logger.error('AI 生成菜谱失败', error);
      return [];
    }
  }
}
