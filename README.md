# Sui地址交易哈希查询API服务

这是一个基于Node.js + TypeScript的后端服务，用于查询Sui区块链上特定地址的交易哈希。

## 功能特性

- 🔍 查询Sui地址的交易哈希
- ⏰ 支持时间范围过滤
- 📊 支持分页查询
- 🚀 高性能的RESTful API
- 🛡️ 内置安全中间件

## 技术栈

- **运行时**: Node.js
- **语言**: TypeScript
- **框架**: Express.js
- **区块链**: Sui Full Node API
- **安全**: Helmet, CORS

## 快速开始

### 1. 安装依赖

```bash
npm install
# 或者使用 yarn
yarn install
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
# 或者使用 yarn
yarn dev
```

### 4. 生产模式运行

```bash
npm run build
npm start
# 或者使用 yarn
yarn build
yarn start
```

## API接口

### 交易哈希查询接口

**GET** `/check/address/transaction-hashes`

#### 查询参数

- `address` (必需): Sui地址
- `startTime` (可选): 开始时间 (ISO 8601格式)
- `endTime` (可选): 结束时间 (ISO 8601格式)
- `limit` (可选): 返回交易数量限制，默认100，最大1000

#### 示例请求

```bash
# 查询地址的所有交易哈希（默认100条）
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS"

# 查询指定时间范围的交易哈希
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&startTime=2024-01-01T00:00:00Z&endTime=2024-01-31T23:59:59Z"

# 限制返回交易数量
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&limit=50"
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "address": "0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS",
    "totalHashes": 25,
    "transactionHashes": [
      "Ao1QyN9UTmYzb2ead3D5xhSBk7TvACRvmnJW8gRbwP99",
      "Bp2RzO0VUnZ0c3fbe4E6yiTC8lUwBDdSwnKX9hScxQO00"
    ],
    "timeRange": {
      "startTime": "2024-01-01T00:00:00.000Z",
      "endTime": "2024-01-31T23:59:59.000Z"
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

## 测试方式

### 1. 使用 curl 命令行测试

#### 基本查询测试
```bash
# 测试健康检查
curl http://localhost:8766/health

# 测试API文档页面
curl http://localhost:8766/

# 测试交易哈希查询（使用示例地址）
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS"
```

#### 时间范围查询测试
```bash
# 测试指定时间范围查询
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&startTime=2024-01-01T00:00:00Z&endTime=2024-01-31T23:59:59Z"

# 测试限制数量查询
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&limit=10"
```

### 2. 使用 Postman 测试

1. 创建新的 Collection
2. 添加以下请求：

#### 健康检查
- **Method**: GET
- **URL**: `http://localhost:8766/health`

#### 交易哈希查询
- **Method**: GET
- **URL**: `http://localhost:8766/check/address/transaction-hashes`
- **Query Params**:
  - `address`: `0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS`
  - `startTime`: `2024-01-01T00:00:00Z` (可选)
  - `endTime`: `2024-01-31T23:59:59Z` (可选)
  - `limit`: `50` (可选)

### 3. 使用浏览器测试

直接在浏览器中访问以下URL：

```
# 健康检查
http://localhost:8766/health

# API文档
http://localhost:8766/

# 交易哈希查询（需要URL编码）
http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS
```

### 4. 错误测试

#### 测试无效地址
```bash
curl "http://localhost:8766/check/address/transaction-hashes?address=invalid_address"
```

#### 测试缺少必需参数
```bash
curl "http://localhost:8766/check/address/transaction-hashes"
```

#### 测试时间格式错误
```bash
curl "http://localhost:8766/check/address/transaction-hashes?address=0x123...&startTime=invalid_time&endTime=2024-01-31T23:59:59Z"
```

#### 测试时间范围错误
```bash
curl "http://localhost:8766/check/address/transaction-hashes?address=0x123...&startTime=2024-01-31T23:59:59Z&endTime=2024-01-01T00:00:00Z"
```

### 5. 性能测试

#### 测试大量数据查询
```bash
# 测试最大限制
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&limit=1000"
```

## 项目结构

```
src/
├── check/               # 检查相关功能
│   ├── addressController.ts  # 地址控制器
│   └── addressService.ts     # 地址服务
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

1. 确保服务器已启动并运行在端口 8766
2. 默认连接到Sui主网，可通过环境变量修改
3. 大量交易查询可能需要较长时间
4. 建议在生产环境中配置自定义RPC端点
5. 时间参数使用ISO 8601格式：`YYYY-MM-DDTHH:mm:ssZ`

## 许可证

MIT
