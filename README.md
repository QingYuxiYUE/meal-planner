# 食材管家 - 智能菜单推荐系统

## 快速启动

### 前置条件
- Docker（运行 PostgreSQL）
- Node.js 18+
- 通义千问 API Key（DashScope，可在 backend/.env 中配置）

### 1. 启动数据库

```bash
docker-compose up -d
```

### 2. 初始化数据库

```bash
cd backend
npx prisma migrate deploy
npx prisma db seed
```

### 3. 启动后端（端口 3000）

```bash
cd backend
npm run start:dev
```

### 4. 启动前端（端口 5173）

```bash
cd frontend
npm run dev
```

### 5. 访问

浏览器打开 http://localhost:5173

## 功能说明

- **食材库**：录入采购的食材，设置数量、单位和保质期
- **菜单推荐**：基于现有食材和口味偏好智能推荐菜谱，不足时 AI 实时生成
- **口味偏好**：设置辣/酸/甜/咸/清淡各维度的喜好权重（1-5分）
- **开始烹饪**：选择菜谱后自动扣减食材用量，记入历史
- **购物清单**：创建和管理购物清单，支持勾选
- **历史记录**：查看烹饪历史和营养摄入统计

## 环境变量（backend/.env）

| 变量 | 说明 |
|------|------|
| DATABASE_URL | PostgreSQL 连接串 |
| JWT_SECRET | JWT 签名密钥 |
| DASHSCOPE_API_KEY | 通义千问 API Key（AI 菜谱生成功能需要，从 dashscope.console.aliyun.com 获取） |
