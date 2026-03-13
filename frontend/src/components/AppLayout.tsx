import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Typography } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  BulbOutlined,
  HeartOutlined,
  ShoppingCartOutlined,
  HistoryOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';

const { Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/ingredients', icon: <AppstoreOutlined />, label: '食材库' },
  { key: '/recommend', icon: <BulbOutlined />, label: '菜单推荐' },
  { key: '/preferences', icon: <HeartOutlined />, label: '口味偏好' },
  { key: '/shopping', icon: <ShoppingCartOutlined />, label: '购物清单' },
  { key: '/history', icon: <HistoryOutlined />, label: '历史记录' },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, logout } = useAuthStore();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        width={200}
        style={{ borderRight: '1px solid #f0f0f0', position: 'relative' }}
      >
        <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <Typography.Title level={4} style={{ margin: 0 }}>食材管家</Typography.Title>
        </div>
        <Menu
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 0,
            right: 0,
            padding: '0 16px',
          }}
        >
          <div style={{ marginBottom: 8, textAlign: 'center', fontSize: 12, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {email}
          </div>
          <Button icon={<LogoutOutlined />} block onClick={logout}>
            退出
          </Button>
        </div>
      </Sider>
      <Layout>
        <Content style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
