import { useState, useEffect } from 'react';
import { List, Card, Tag, Typography, Statistic, Row, Col, Empty } from 'antd';
import { ClockCircleOutlined, FireOutlined } from '@ant-design/icons';
import api from '../services/api';
import dayjs from 'dayjs';

interface Recipe {
  id: string;
  name: string;
  cuisineType: string;
  difficulty: string;
  flavorTags: string[];
  nutrition: { calories: number };
}

interface HistoryItem {
  id: string;
  cookedAt: string;
  rating: number | null;
  recipe: Recipe;
}

interface Stats {
  totalCooked: number;
  totalCalories: number;
  avgCaloriesPerMeal: number;
  recentRecipes: string[];
}

const FLAVOR_COLOR: Record<string, string> = {
  辣: 'red', 酸: 'gold', 甜: 'pink', 咸: 'blue',
  清淡: 'cyan', 香: 'purple', 鲜: 'green', 麻: 'volcano',
};

export default function HistoryPage() {
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalCooked: 0,
    totalCalories: 0,
    avgCaloriesPerMeal: 0,
    recentRecipes: [],
  });

  useEffect(() => {
    Promise.all([
      api.get<HistoryItem[]>('/history'),
      api.get<Stats>('/history/stats'),
    ]).then(([h, s]) => {
      setHistories(h.data);
      setStats(s.data);
    }).catch(() => {});
  }, []);

  return (
    <div>
      <Typography.Title level={4}>烹饪历史</Typography.Title>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="累计烹饪次数" value={stats.totalCooked} suffix="次" />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="累计摄入热量"
              value={stats.totalCalories}
              suffix="千卡"
              prefix={<FireOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="平均每餐热量"
              value={stats.avgCaloriesPerMeal}
              suffix="千卡"
            />
          </Card>
        </Col>
      </Row>

      {histories.length === 0 ? (
        <Empty description="还没有烹饪记录，去推荐页面做一道菜吧！" />
      ) : (
        <List
          dataSource={histories}
          renderItem={(item: HistoryItem) => (
            <List.Item>
              <List.Item.Meta
                title={
                  <span>
                    {item.recipe.name}
                    <Tag style={{ marginLeft: 8 }}>{item.recipe.cuisineType}</Tag>
                  </span>
                }
                description={
                  <span style={{ color: '#888' }}>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    {dayjs(item.cookedAt).format('YYYY-MM-DD HH:mm')}
                    <span style={{ marginLeft: 16 }}>
                      {item.recipe.flavorTags.map((t: string) => (
                        <Tag key={t} color={FLAVOR_COLOR[t] || 'default'} style={{ marginBottom: 0 }}>
                          {t}
                        </Tag>
                      ))}
                    </span>
                  </span>
                }
              />
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#888', fontSize: 12 }}>
                  <FireOutlined /> {item.recipe.nutrition?.calories ?? '-'} 千卡
                </div>
                <Tag
                  color={
                    item.recipe.difficulty === '简单' ? 'green' :
                    item.recipe.difficulty === '复杂' ? 'red' : 'orange'
                  }
                >
                  {item.recipe.difficulty}
                </Tag>
              </div>
            </List.Item>
          )}
        />
      )}
    </div>
  );
}
