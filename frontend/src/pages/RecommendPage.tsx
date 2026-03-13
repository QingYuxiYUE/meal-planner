import { useState, useEffect } from 'react';
import {
  Row, Col, Card, Tag, Button, Modal, Steps,
  Descriptions, Spin, Empty, Typography, message
} from 'antd';
import {
  ClockCircleOutlined, FireOutlined, ThunderboltOutlined,
  ReloadOutlined, RobotOutlined
} from '@ant-design/icons';
import api from '../services/api';

interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface RecipeIngredient {
  id: string;
  ingredientName: string;
  quantityRequired: number;
  unit: string;
}

interface CookingStep {
  id: string;
  stepNumber: number;
  description: string;
}

interface Recipe {
  id: string;
  name: string;
  description: string;
  cuisineType: string;
  difficulty: string;
  cookTimeMinutes: number;
  flavorTags: string[];
  nutrition: Nutrition;
  source: string;
  ingredients: RecipeIngredient[];
  steps: CookingStep[];
}

const FLAVOR_COLOR: Record<string, string> = {
  辣: 'red', 酸: 'gold', 甜: 'pink', 咸: 'blue',
  清淡: 'cyan', 香: 'purple', 鲜: 'green', 麻: 'volcano',
};

const DIFFICULTY_COLOR: Record<string, string> = {
  简单: 'green', 中等: 'orange', 复杂: 'red',
};

export default function RecommendPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [cooking, setCooking] = useState(false);

  const fetchRecommend = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Recipe[]>('/recipes/recommend');
      setRecipes(data);
      if (data.length === 0) {
        message.info('暂无推荐，请先添加食材');
      }
    } catch {
      message.error('获取推荐失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecommend(); }, []);

  const handleCook = async () => {
    if (!selected) return;
    setCooking(true);
    try {
      await api.post(`/recipes/cook/${selected.id}`);
      message.success('烹饪完成！食材已自动扣减，已记入历史。');
      setSelected(null);
      fetchRecommend();
    } catch {
      message.error('记录失败');
    } finally {
      setCooking(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>今日推荐菜单</Typography.Title>
        <Button icon={<ReloadOutlined />} onClick={fetchRecommend} loading={loading}>
          重新推荐
        </Button>
      </div>

      <Spin spinning={loading} tip="正在推荐中（如有需要会调用 AI，请稍候）...">
        {!loading && recipes.length === 0 ? (
          <Empty
            description="暂无推荐菜单，请先在食材库添加食材"
            style={{ marginTop: 80 }}
          />
        ) : (
          <Row gutter={[16, 16]}>
            {recipes.map(recipe => (
              <Col xs={24} sm={12} lg={8} key={recipe.id}>
                <Card
                  hoverable
                  onClick={() => setSelected(recipe)}
                  style={{ height: '100%' }}
                  title={
                    <span>
                      {recipe.name}
                      {recipe.source === 'ai_generated' && (
                        <Tag color="purple" style={{ marginLeft: 8 }}>
                          <RobotOutlined /> AI
                        </Tag>
                      )}
                    </span>
                  }
                >
                  <p style={{ color: '#888', fontSize: 13, marginBottom: 12, minHeight: 40 }}>
                    {recipe.description}
                  </p>

                  <div style={{ marginBottom: 12 }}>
                    {recipe.flavorTags.map(t => (
                      <Tag key={t} color={FLAVOR_COLOR[t] || 'default'}>{t}</Tag>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 12, fontSize: 13, color: '#888', flexWrap: 'wrap' }}>
                    <span><ClockCircleOutlined /> {recipe.cookTimeMinutes} 分钟</span>
                    <span><FireOutlined /> {recipe.nutrition?.calories ?? '-'} 千卡</span>
                    <Tag color={DIFFICULTY_COLOR[recipe.difficulty]}>{recipe.difficulty}</Tag>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      <Modal
        title={
          <span>
            {selected?.name}
            {selected?.source === 'ai_generated' && (
              <Tag color="purple" style={{ marginLeft: 8 }}>AI 生成</Tag>
            )}
          </span>
        }
        open={!!selected}
        onCancel={() => setSelected(null)}
        width={680}
        footer={[
          <Button key="cancel" onClick={() => setSelected(null)}>
            取消
          </Button>,
          <Button
            key="cook"
            type="primary"
            icon={<ThunderboltOutlined />}
            onClick={handleCook}
            loading={cooking}
          >
            开始烹饪（自动扣减食材）
          </Button>,
        ]}
      >
        {selected && (
          <>
            <Descriptions size="small" column={3} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="菜系">{selected.cuisineType}</Descriptions.Item>
              <Descriptions.Item label="时长">{selected.cookTimeMinutes} 分钟</Descriptions.Item>
              <Descriptions.Item label="难度">
                <Tag color={DIFFICULTY_COLOR[selected.difficulty]}>{selected.difficulty}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="热量">{selected.nutrition?.calories} 千卡</Descriptions.Item>
              <Descriptions.Item label="蛋白质">{selected.nutrition?.protein}g</Descriptions.Item>
              <Descriptions.Item label="碳水">{selected.nutrition?.carbs}g</Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5}>所需食材</Typography.Title>
            <div style={{ marginBottom: 16 }}>
              {selected.ingredients?.map(i => (
                <Tag key={i.id} style={{ marginBottom: 4 }}>
                  {i.ingredientName} {i.quantityRequired}{i.unit}
                </Tag>
              ))}
            </div>

            <Typography.Title level={5}>烹饪步骤</Typography.Title>
            <Steps
              direction="vertical"
              size="small"
              current={-1}
              items={selected.steps?.map(s => ({
                title: `第 ${s.stepNumber} 步`,
                description: s.description,
              }))}
            />
          </>
        )}
      </Modal>
    </div>
  );
}
