import { useState, useEffect } from 'react';
import {
  List, Button, Card, Checkbox, Input, InputNumber,
  Space, Typography, Tag, message, Empty, Modal,
} from 'antd';
import { PlusOutlined, DeleteOutlined, CheckOutlined } from '@ant-design/icons';
import api from '../services/api';
import dayjs from 'dayjs';

interface ShoppingItem {
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

interface ShoppingList {
  id: string;
  items: ShoppingItem[];
  createdAt: string;
  isCompleted: boolean;
}

export default function ShoppingPage() {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ShoppingItem[]>([
    { name: '', quantity: 1, unit: '个', checked: false },
  ]);

  const fetchLists = async () => {
    const { data } = await api.get<ShoppingList[]>('/shopping');
    setLists(data);
  };

  useEffect(() => { fetchLists(); }, []);

  const handleCreate = async () => {
    const validItems = items.filter(i => i.name.trim());
    if (validItems.length === 0) {
      message.warning('请至少添加一项');
      return;
    }
    try {
      await api.post('/shopping', { items: validItems });
      message.success('购物清单已创建');
      setOpen(false);
      setItems([{ name: '', quantity: 1, unit: '个', checked: false }]);
      fetchLists();
    } catch {
      message.error('创建失败');
    }
  };

  const handleToggleItem = async (list: ShoppingList, itemIdx: number) => {
    const newItems = list.items.map((item, idx) =>
      idx === itemIdx ? { ...item, checked: !item.checked } : item
    );
    try {
      await api.patch(`/shopping/${list.id}/items`, { items: newItems });
      fetchLists();
    } catch {
      message.error('更新失败');
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.patch(`/shopping/${id}/complete`);
      message.success('清单已完成');
      fetchLists();
    } catch {
      message.error('操作失败');
    }
  };

  const activeLists = lists.filter(l => !l.isCompleted);
  const completedLists = lists.filter(l => l.isCompleted);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>购物清单</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
          新建清单
        </Button>
      </div>

      {lists.length === 0 && (
        <Empty description="暂无购物清单" style={{ marginTop: 60 }} />
      )}

      {activeLists.map(list => (
        <Card
          key={list.id}
          style={{ marginBottom: 16 }}
          title={`购物清单 · ${dayjs(list.createdAt).format('MM-DD HH:mm')}`}
          extra={
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => handleComplete(list.id)}
            >
              标记完成
            </Button>
          }
        >
          <List
            dataSource={list.items}
            renderItem={(item, idx) => (
              <List.Item>
                <Checkbox
                  checked={item.checked}
                  onChange={() => handleToggleItem(list, idx)}
                >
                  <span style={{ textDecoration: item.checked ? 'line-through' : 'none', color: item.checked ? '#aaa' : 'inherit' }}>
                    {item.name}
                  </span>
                  <Tag style={{ marginLeft: 8 }}>{item.quantity} {item.unit}</Tag>
                </Checkbox>
              </List.Item>
            )}
          />
        </Card>
      ))}

      {completedLists.length > 0 && (
        <>
          <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            已完成的清单
          </Typography.Text>
          {completedLists.map(list => (
            <Card
              key={list.id}
              size="small"
              style={{ marginBottom: 8, opacity: 0.6 }}
              title={
                <span>
                  <Tag color="green">已完成</Tag>
                  {dayjs(list.createdAt).format('MM-DD HH:mm')}
                </span>
              }
            >
              <div style={{ color: '#aaa', textDecoration: 'line-through' }}>
                {list.items.map(i => `${i.name} ${i.quantity}${i.unit}`).join('、')}
              </div>
            </Card>
          ))}
        </>
      )}

      <Modal
        title="新建购物清单"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleCreate}
        okText="创建"
        cancelText="取消"
        width={500}
      >
        <div style={{ marginTop: 16 }}>
          {items.map((item, idx) => (
            <Space key={idx} style={{ marginBottom: 8, width: '100%' }} align="baseline">
              <Input
                placeholder="食材名称"
                value={item.name}
                onChange={e => {
                  const newItems = [...items];
                  newItems[idx] = { ...item, name: e.target.value };
                  setItems(newItems);
                }}
                style={{ width: 140 }}
              />
              <InputNumber
                min={0.1}
                step={0.5}
                value={item.quantity}
                onChange={v => {
                  const newItems = [...items];
                  newItems[idx] = { ...item, quantity: v ?? 1 };
                  setItems(newItems);
                }}
                style={{ width: 80 }}
              />
              <Input
                placeholder="单位"
                value={item.unit}
                onChange={e => {
                  const newItems = [...items];
                  newItems[idx] = { ...item, unit: e.target.value };
                  setItems(newItems);
                }}
                style={{ width: 60 }}
              />
              {items.length > 1 && (
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                />
              )}
            </Space>
          ))}
          <Button
            type="dashed"
            block
            icon={<PlusOutlined />}
            onClick={() => setItems([...items, { name: '', quantity: 1, unit: '个', checked: false }])}
            style={{ marginTop: 8 }}
          >
            添加一行
          </Button>
        </div>
      </Modal>
    </div>
  );
}
