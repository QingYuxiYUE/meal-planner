import { useState, useEffect } from 'react';
import { Card, Slider, Button, message, Typography, Space } from 'antd';
import api from '../services/api';

interface FlavorTag {
  tag: string;
  weight: number;
}

const FLAVORS: Array<{ tag: string; emoji: string; desc: string }> = [
  { tag: '辣', emoji: '🌶️', desc: '麻辣、香辣' },
  { tag: '酸', emoji: '🍋', desc: '醋溜、糖醋' },
  { tag: '甜', emoji: '🍯', desc: '甜口、糖醋' },
  { tag: '咸', emoji: '🧂', desc: '咸鲜、酱香' },
  { tag: '清淡', emoji: '🥗', desc: '清蒸、白灼' },
];

const MARKS = { 1: '不喜欢', 3: '一般', 5: '很喜欢' };

export default function PreferencesPage() {
  const [weights, setWeights] = useState<Record<string, number>>({
    辣: 3, 酸: 3, 甜: 3, 咸: 3, 清淡: 3,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ flavorTags: FlavorTag[] }>('/preferences').then(({ data }) => {
      if (data?.flavorTags) {
        const w: Record<string, number> = {};
        data.flavorTags.forEach(f => { w[f.tag] = f.weight; });
        setWeights(w);
      }
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const flavorTags: FlavorTag[] = FLAVORS.map(f => ({
        tag: f.tag,
        weight: weights[f.tag] ?? 3,
      }));
      await api.put('/preferences', { flavorTags });
      message.success('口味偏好已保存！下次推荐将按此优先');
    } catch {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <Typography.Title level={4}>口味偏好设置</Typography.Title>
      <Typography.Text type="secondary">
        设置你的口味喜好，系统会优先推荐符合偏好的菜谱
      </Typography.Text>

      <Card style={{ marginTop: 16 }}>
        {FLAVORS.map(f => (
          <div key={f.tag} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Space>
                <span style={{ fontSize: 20 }}>{f.emoji}</span>
                <div>
                  <strong>{f.tag}</strong>
                  <span style={{ marginLeft: 8, color: '#888', fontSize: 12 }}>{f.desc}</span>
                </div>
              </Space>
              <span style={{ color: '#1677ff', fontWeight: 'bold', fontSize: 16 }}>
                {weights[f.tag] ?? 3} / 5
              </span>
            </div>
            <Slider
              min={1}
              max={5}
              step={1}
              value={weights[f.tag] ?? 3}
              marks={MARKS}
              onChange={v => setWeights(prev => ({ ...prev, [f.tag]: v }))}
            />
          </div>
        ))}

        <Button
          type="primary"
          block
          size="large"
          onClick={handleSave}
          loading={saving}
          style={{ marginTop: 8 }}
        >
          保存偏好
        </Button>
      </Card>
    </div>
  );
}
