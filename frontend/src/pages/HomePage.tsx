import { useState, useEffect } from 'react';
import { Row, Col, Card, Tag, Alert, Button, Typography, Empty, Spin } from 'antd';
import { WarningOutlined, BulbOutlined, ClockCircleOutlined, FireOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import dayjs from 'dayjs';

interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  expiryDate: string | null;
}

interface Recipe {
  id: string;
  name: string;
  description: string;
  cookTimeMinutes: number;
  difficulty: string;
  flavorTags: string[];
  nutrition: { calories: number };
}

export default function HomePage() {
  const navigate = useNavigate();
  const email = useAuthStore(s => s.email);
  const [expiring, setExpiring] = useState<Ingredient[]>([]);
  const [recommendations, setRecommendations] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ingRes, recRes] = await Promise.all([
          api.get<Ingredient[]>('/ingredients'),
          api.get<Recipe[]>('/recipes/recommend'),
        ]);

        // 筛选 3 天内过期的食材
        const now = dayjs();
        const soon = ingRes.data.filter(i => {
          if (!i.expiryDate) return false;
          const days = dayjs(i.expiryDate).diff(now, 'day');
          return days >= 0 && days <= 3;
        });
        setExpiring(soon);
        setRecommendations(recRes.data.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const DIFFICULTY_COLOR: Record<string, string> = {
    简单: 'green', 中等: 'orange', 复杂: 'red',
  };

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 4 }}>
        你好！{email?.split('@')[0]}
      </Typography.Title>
      <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
        {dayjs().format('YYYY年MM月DD日')} · 今天吃什么？
      </Typography.Text>

      {expiring.length > 0 && (
        <Alert
          type="warning"
          icon={<WarningOutlined />}
          showIcon
          style={{ marginBottom: 24 }}
          message={`${expiring.length} 种食材即将过期，建议优先使用`}
          description={
            <span>
              {expiring.map(i => (
                <Tag key={i.id} color="orange" style={{ marginBottom: 4 }}>
                  {i.name}（{dayjs(i.expiryDate!).diff(dayjs(), 'day')} 天后过期）
                </Tag>
              ))}
            </span>
          }
          action={
            <Button size="small" onClick={() => navigate('/recommend')}>
              查看推荐
            </Button>
          }
        />
      )}

      <Typography.Title level={5}>
        <BulbOutlined style={{ marginRight: 8 }} />
        今日推荐（点击查看详情）
      </Typography.Title>

      <Spin spinning={loading}>
        {!loading && recommendations.length === 0 ? (
          <Empty
            description="请先添加食材，系统将为你推荐菜单"
            style={{ marginTop: 40 }}
          >
            <Button type="primary" onClick={() => navigate('/ingredients')}>
              去添加食材
            </Button>
          </Empty>
        ) : (
          <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
            {recommendations.map(recipe => (
              <Col xs={24} sm={8} key={recipe.id}>
                <Card
                  hoverable
                  size="small"
                  onClick={() => navigate('/recommend')}
                  title={recipe.name}
                >
                  <p style={{ color: '#888', fontSize: 12, marginBottom: 8 }}>
                    {recipe.description}
                  </p>
                  <div style={{ display: 'flex', gap: 8, fontSize: 12, color: '#888' }}>
                    <span><ClockCircleOutlined /> {recipe.cookTimeMinutes}分钟</span>
                    <span><FireOutlined /> {recipe.nutrition?.calories}千卡</span>
                    <Tag color={DIFFICULTY_COLOR[recipe.difficulty]} style={{ margin: 0 }}>
                      {recipe.difficulty}
                    </Tag>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </div>
  );
}
