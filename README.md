# Sui地址分析API服务

这是一个基于Node.js + TypeScript的后端服务，用于分析Sui区块链上特定地址的调用情况。

## 功能特性

- 🔍 分析Sui地址的交易历史
- ⏰ 支持时间范围过滤
- 📊 提供详细的交易分析报告
- 🚀 高性能的RESTful API
- 🛡️ 内置安全中间件

## 技术栈

- **运行时**: Node.js
- **语言**: TypeScript
- **框架**: Express.js
- **区块链**: Sui SDK (@mysten/sui.js)
- **安全**: Helmet, CORS

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 环境配置

复制环境变量文件并配置：

```bash
cp env.example .env
```

编辑 `.env` 文件，根据需要修改配置。

### 3. 开发模式运行

```bash
npm run dev
```

### 4. 生产模式运行

```bash
npm run build
npm start
```

## API接口

### 地址分析接口

**GET** `/api/address/analyze`

#### 查询参数

- `address` (必需): Sui地址
- `startTime` (可选): 开始时间 (ISO 8601格式)
- `endTime` (可选): 结束时间 (ISO 8601格式)
- `limit` (可选): 返回交易数量限制，默认100

#### 示例请求

```bash
# 分析地址的所有交易
curl "http://localhost:8766/api/address/analyze?address=0x123..."

# 分析指定时间范围的交易
curl "http://localhost:8766/api/address/analyze?address=0x123...&startTime=2024-01-01T00:00:00Z&endTime=2024-01-31T23:59:59Z"

# 限制返回交易数量
curl "http://localhost:8766/api/address/analyze?address=0x123...&limit=50"
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "address": "0x123...",
    "analysisPeriod": {
      "startTime": "2024-01-01T00:00:00.000Z",
      "endTime": "2024-01-31T23:59:59.000Z"
    },
    "totalTransactions": 25,
    "analysis": {
      "transactionTypes": {
        "TransferObject": 15,
        "Call": 10
      },
      "interactedContracts": {},
      "tokenTransfers": {
        "total": 25,
        "incoming": 12,
        "outgoing": 13
      },
      "timeDistribution": {
        "hourly": { "9": 5, "14": 8, "20": 12 },
        "daily": { "Mon Jan 01 2024": 8, "Tue Jan 02 2024": 17 }
      },
      "transactionAmounts": {
        "total": 25,
        "average": 25,
        "max": 25,
        "min": 25
      }
    }
  }
}
```

### 健康检查

**GET** `/health`

返回服务器状态信息。

### 根路径

**GET** `/`

返回API服务的基本信息和可用端点。

## 项目结构

```
src/
├── controllers/          # 控制器
│   └── addressController.ts
├── types/               # 类型定义
│   └── index.ts
└── index.ts             # 主入口文件
```

## 开发

### 可用脚本

- `npm run dev`: 开发模式运行
- `npm run build`: 构建TypeScript代码
- `npm run start`: 生产模式运行
- `npm run watch`: 监听文件变化自动重启

### 代码规范

- 使用TypeScript严格模式
- 遵循ESLint规则
- 中文注释
- 错误处理完善

## 注意事项

1. 确保已安装Sui CLI和相关工具
2. 默认连接到Sui主网，可通过环境变量修改
3. 大量交易查询可能需要较长时间
4. 建议在生产环境中配置自定义RPC端点

## 许可证

MIT
