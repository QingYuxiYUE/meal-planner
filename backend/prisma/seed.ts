import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';
dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const recipes = [
  {
    name: '番茄炒鸡蛋',
    description: '家常经典，酸甜可口',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 15,
    flavorTags: ['酸', '甜'],
    nutrition: { calories: 180, protein: 12, carbs: 8, fat: 10 },
    ingredients: [
      { name: '番茄', qty: 2, unit: '个' },
      { name: '鸡蛋', qty: 3, unit: '个' },
      { name: '盐', qty: 5, unit: '克' },
      { name: '糖', qty: 5, unit: '克' },
      { name: '葱', qty: 1, unit: '根' },
    ],
    steps: [
      '番茄切块，鸡蛋打散备用',
      '热锅冷油，倒入蛋液翻炒至凝固，盛出备用',
      '锅中再加油，下番茄块翻炒出汁',
      '加入鸡蛋，加盐和少许糖调味',
      '翻炒均匀，撒葱花出锅',
    ],
  },
  {
    name: '红烧肉',
    description: '酱香浓郁，入口即化',
    cuisineType: '家常',
    difficulty: '中等',
    cookTimeMinutes: 90,
    flavorTags: ['咸', '甜', '香'],
    nutrition: { calories: 450, protein: 25, carbs: 15, fat: 32 },
    ingredients: [
      { name: '猪五花肉', qty: 500, unit: '克' },
      { name: '生抽', qty: 30, unit: '毫升' },
      { name: '老抽', qty: 15, unit: '毫升' },
      { name: '料酒', qty: 30, unit: '毫升' },
      { name: '糖', qty: 20, unit: '克' },
      { name: '姜', qty: 3, unit: '片' },
    ],
    steps: [
      '五花肉切 3cm 方块，冷水下锅焯水 5 分钟，捞出洗净',
      '锅中加糖小火炒至焦糖色，下肉块翻炒上色',
      '加料酒、生抽、老抽、姜片翻炒均匀',
      '加开水没过肉块，大火烧开后转小火炖 60 分钟',
      '大火收汁至浓稠，装盘即可',
    ],
  },
  {
    name: '麻婆豆腐',
    description: '麻辣鲜香，下饭神器',
    cuisineType: '川菜',
    difficulty: '中等',
    cookTimeMinutes: 20,
    flavorTags: ['辣', '麻', '咸'],
    nutrition: { calories: 220, protein: 15, carbs: 8, fat: 14 },
    ingredients: [
      { name: '豆腐', qty: 400, unit: '克' },
      { name: '猪肉末', qty: 100, unit: '克' },
      { name: '豆瓣酱', qty: 30, unit: '克' },
      { name: '花椒', qty: 5, unit: '克' },
      { name: '姜', qty: 5, unit: '克' },
      { name: '蒜', qty: 3, unit: '瓣' },
    ],
    steps: [
      '豆腐切 2cm 方块，加盐水焯 2 分钟沥干',
      '热锅下油，炒香豆瓣酱至出红油',
      '下姜末蒜末炒香，加肉末翻炒变色',
      '加水或高汤 200ml，下豆腐轻轻翻炒',
      '水淀粉勾芡，撒花椒粉和葱花出锅',
    ],
  },
  {
    name: '蒜蓉炒菠菜',
    description: '清淡健康，简单快手',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 10,
    flavorTags: ['清淡', '香'],
    nutrition: { calories: 85, protein: 4, carbs: 6, fat: 5 },
    ingredients: [
      { name: '菠菜', qty: 300, unit: '克' },
      { name: '蒜', qty: 4, unit: '瓣' },
      { name: '盐', qty: 3, unit: '克' },
    ],
    steps: [
      '菠菜洗净，切段备用',
      '蒜切末备用',
      '热锅下油，爆香蒜末',
      '下菠菜大火翻炒 2 分钟',
      '加盐调味，出锅装盘',
    ],
  },
  {
    name: '酸辣土豆丝',
    description: '酸辣爽口，开胃下饭',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 15,
    flavorTags: ['酸', '辣'],
    nutrition: { calories: 150, protein: 3, carbs: 28, fat: 4 },
    ingredients: [
      { name: '土豆', qty: 2, unit: '个' },
      { name: '干辣椒', qty: 5, unit: '个' },
      { name: '醋', qty: 20, unit: '毫升' },
      { name: '盐', qty: 3, unit: '克' },
      { name: '葱', qty: 1, unit: '根' },
    ],
    steps: [
      '土豆去皮切细丝，清水浸泡 10 分钟去淀粉',
      '锅中热油，下干辣椒炒香',
      '下土豆丝大火翻炒 3 分钟',
      '沿锅边淋入醋，加盐调味',
      '撒葱花出锅',
    ],
  },
  {
    name: '可乐鸡翅',
    description: '酱香甜口，老少皆宜',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 30,
    flavorTags: ['甜', '咸', '香'],
    nutrition: { calories: 310, protein: 22, carbs: 18, fat: 15 },
    ingredients: [
      { name: '鸡翅', qty: 8, unit: '个' },
      { name: '可乐', qty: 200, unit: '毫升' },
      { name: '生抽', qty: 20, unit: '毫升' },
      { name: '姜', qty: 3, unit: '片' },
    ],
    steps: [
      '鸡翅正反面划刀，加生抽姜片腌制 15 分钟',
      '热锅少油，鸡翅煎至两面金黄',
      '倒入可乐，加生抽',
      '大火烧开转中火焖 15 分钟',
      '大火收汁至浓稠即可',
    ],
  },
  {
    name: '蛋炒饭',
    description: '快手主食，香气扑鼻',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 10,
    flavorTags: ['咸', '香'],
    nutrition: { calories: 380, protein: 14, carbs: 58, fat: 10 },
    ingredients: [
      { name: '米饭', qty: 300, unit: '克' },
      { name: '鸡蛋', qty: 2, unit: '个' },
      { name: '葱', qty: 2, unit: '根' },
      { name: '盐', qty: 3, unit: '克' },
      { name: '生抽', qty: 10, unit: '毫升' },
    ],
    steps: [
      '鸡蛋打散，葱切葱花备用',
      '热锅多油，下蛋液炒成碎块盛出',
      '原锅下米饭（最好是隔夜饭），大火翻炒散开',
      '加入鸡蛋，加盐和生抽调味',
      '撒葱花翻炒均匀出锅',
    ],
  },
  {
    name: '清蒸鱼',
    description: '鲜嫩清淡，营养丰富',
    cuisineType: '粤菜',
    difficulty: '中等',
    cookTimeMinutes: 20,
    flavorTags: ['清淡', '鲜'],
    nutrition: { calories: 180, protein: 28, carbs: 2, fat: 6 },
    ingredients: [
      { name: '鱼', qty: 1, unit: '条' },
      { name: '姜', qty: 10, unit: '克' },
      { name: '葱', qty: 2, unit: '根' },
      { name: '生抽', qty: 20, unit: '毫升' },
    ],
    steps: [
      '鱼处理干净，两面划刀，加盐姜腌制 10 分钟',
      '蒸锅上汽后，放入鱼大火蒸 8-10 分钟',
      '取出去掉蒸出的水，铺上姜丝葱丝',
      '浇上生抽，淋热油激香即可',
    ],
  },
  {
    name: '辣椒炒肉',
    description: '湘菜经典，下饭必备',
    cuisineType: '湘菜',
    difficulty: '简单',
    cookTimeMinutes: 15,
    flavorTags: ['辣', '咸', '香'],
    nutrition: { calories: 280, protein: 20, carbs: 5, fat: 18 },
    ingredients: [
      { name: '猪肉', qty: 200, unit: '克' },
      { name: '青辣椒', qty: 200, unit: '克' },
      { name: '生抽', qty: 15, unit: '毫升' },
      { name: '蒜', qty: 3, unit: '瓣' },
    ],
    steps: [
      '猪肉切片，加生抽腌制 5 分钟',
      '辣椒切圈，蒜切片备用',
      '热锅下油，爆炒肉片至变色盛出',
      '原锅炒辣椒和蒜片',
      '加入肉片，加盐和生抽翻炒均匀出锅',
    ],
  },
  {
    name: '西红柿鸡蛋汤',
    description: '家常汤品，酸甜开胃',
    cuisineType: '家常',
    difficulty: '简单',
    cookTimeMinutes: 10,
    flavorTags: ['酸', '鲜'],
    nutrition: { calories: 95, protein: 6, carbs: 6, fat: 5 },
    ingredients: [
      { name: '番茄', qty: 2, unit: '个' },
      { name: '鸡蛋', qty: 2, unit: '个' },
      { name: '盐', qty: 3, unit: '克' },
      { name: '葱', qty: 1, unit: '根' },
    ],
    steps: [
      '番茄切块，鸡蛋打散备用',
      '锅中加水烧开',
      '下番茄块煮 3 分钟',
      '缓慢倒入蛋液，边倒边搅成蛋花',
      '加盐调味，撒葱花出锅',
    ],
  },
];

async function main() {
  console.log('开始写入种子数据...');

  // 清理已有数据
  await prisma.cookingStep.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();

  for (const r of recipes) {
    const recipe = await prisma.recipe.create({
      data: {
        name: r.name,
        description: r.description,
        cuisineType: r.cuisineType,
        difficulty: r.difficulty,
        cookTimeMinutes: r.cookTimeMinutes,
        flavorTags: r.flavorTags,
        nutrition: r.nutrition,
        source: 'local',
      },
    });

    for (const ing of r.ingredients) {
      await prisma.recipeIngredient.create({
        data: {
          recipeId: recipe.id,
          ingredientName: ing.name,
          quantityRequired: ing.qty,
          unit: ing.unit,
        },
      });
    }

    for (let i = 0; i < r.steps.length; i++) {
      await prisma.cookingStep.create({
        data: {
          recipeId: recipe.id,
          stepNumber: i + 1,
          description: r.steps[i],
        },
      });
    }
  }

  console.log(`成功写入 ${recipes.length} 道菜谱`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
