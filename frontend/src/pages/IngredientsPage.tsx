import { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, InputNumber,
  Select, DatePicker, Tag, Space, Popconfirm, message, Typography, Badge
} from 'antd';
import { PlusOutlined, DeleteOutlined, MinusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import api from '../services/api';
import dayjs from 'dayjs';

interface Ingredient {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  purchaseDate: string;
  expiryDate: string | null;
}

const CATEGORIES = ['肉类', '蔬菜', '调料', '主食', '其他'];

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchIngredients = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Ingredient[]>('/ingredients');
      setIngredients(data);
    } catch {
      message.error('获取食材列表失败，请刷新重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIngredients(); }, []);

  const handleAdd = async (values: {
    name: string;
    category: string;
    quantity: number;
    unit: string;
    expiryDate?: ReturnType<typeof dayjs>;
  }) => {
    try {
      await api.post('/ingredients', {
        ...values,
        expiryDate: values.expiryDate?.toISOString(),
      });
      message.success('添加成功');
      setOpen(false);
      form.resetFields();
      fetchIngredients();
    } catch {
      message.error('添加失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/ingredients/${id}`);
      message.success('删除成功');
      fetchIngredients();
    } catch {
      message.error('删除失败');
    }
  };

  const handleDeduct = async (id: string, unit: string) => {
    try {
      await api.patch(`/ingredients/${id}/deduct`, { amount: 1 });
      message.success(`已扣减 1 ${unit}`);
      fetchIngredients();
    } catch {
      message.error('扣减失败');
    }
  };

  const getExpiryStatus = (expiryDate: string | null) => {
    if (!expiryDate) return null;
    const days = dayjs(expiryDate).diff(dayjs(), 'day');
    if (days < 0) return { color: 'red', text: `已过期 ${Math.abs(days)} 天`, days };
    if (days <= 3) return { color: 'red', text: `${days} 天后过期`, days };
    if (days <= 7) return { color: 'orange', text: `${days} 天后过期`, days };
    return { color: 'default', text: dayjs(expiryDate).format('MM-DD'), days };
  };

  const columns: ColumnsType<Ingredient> = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Ingredient) => {
        const status = getExpiryStatus(record.expiryDate);
        return (
          <Space>
            {name}
            {status && status.days <= 3 && status.days >= 0 && (
              <Badge dot />
            )}
          </Space>
        );
      },
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => <Tag color="blue">{cat}</Tag>,
      filters: CATEGORIES.map(c => ({ text: c, value: c })),
      onFilter: (value, record) => record.category === value,
    },
    {
      title: '库存',
      key: 'quantity',
      render: (_: unknown, r: Ingredient) => `${r.quantity} ${r.unit}`,
      sorter: (a: Ingredient, b: Ingredient) => a.quantity - b.quantity,
    },
    {
      title: '采购日期',
      dataIndex: 'purchaseDate',
      key: 'purchaseDate',
      render: (d: string) => dayjs(d).format('MM-DD'),
    },
    {
      title: '保质期',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      render: (d: string | null) => {
        const status = getExpiryStatus(d);
        if (!status) return <span style={{ color: '#aaa' }}>未设置</span>;
        return <Tag color={status.color}>{status.text}</Tag>;
      },
      sorter: (a: Ingredient, b: Ingredient) => {
        if (!a.expiryDate) return 1;
        if (!b.expiryDate) return -1;
        return dayjs(a.expiryDate).diff(dayjs(b.expiryDate));
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: Ingredient) => (
        <Space>
          <Button
            size="small"
            icon={<MinusOutlined />}
            onClick={() => handleDeduct(r.id, r.unit)}
            disabled={r.quantity <= 0}
          >
            用了 1 {r.unit}
          </Button>
          <Popconfirm
            title="确认删除这个食材？"
            onConfirm={() => handleDelete(r.id)}
            okText="删除"
            cancelText="取消"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>食材库</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
          添加食材
        </Button>
      </div>

      <Table
        dataSource={ingredients}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
        rowClassName={(record: Ingredient) => {
          const status = getExpiryStatus(record.expiryDate);
          return status && status.days <= 3 && status.days >= 0 ? 'expiry-warning' : '';
        }}
      />

      <Modal
        title="添加食材"
        open={open}
        onCancel={() => { setOpen(false); form.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Form form={form} onFinish={handleAdd} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="食材名称"
            rules={[{ required: true, message: '请输入食材名称' }]}
          >
            <Input placeholder="例如：猪肉、番茄、生抽" />
          </Form.Item>

          <Form.Item
            name="category"
            label="分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select
              placeholder="请选择分类"
              options={CATEGORIES.map(c => ({ label: c, value: c }))}
            />
          </Form.Item>

          <Space style={{ width: '100%' }} align="start">
            <Form.Item
              name="quantity"
              label="数量"
              rules={[{ required: true, message: '请输入数量' }]}
              style={{ marginBottom: 0 }}
            >
              <InputNumber min={0} step={0.1} style={{ width: 120 }} placeholder="0" />
            </Form.Item>
            <Form.Item
              name="unit"
              label="单位"
              rules={[{ required: true, message: '请输入单位' }]}
              style={{ marginBottom: 0 }}
            >
              <Input placeholder="克/个/斤/升" style={{ width: 100 }} />
            </Form.Item>
          </Space>

          <Form.Item
            name="expiryDate"
            label="保质期（可选）"
            style={{ marginTop: 16 }}
          >
            <DatePicker style={{ width: '100%' }} placeholder="选择过期日期" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block size="large">
              添加
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <style>{`
        .expiry-warning td { background-color: #fff2f0 !important; }
      `}</style>
    </div>
  );
}
