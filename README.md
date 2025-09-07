# Sui 地址分析器 - 模块化架构版本

## 项目概述

这是一个基于 TypeScript 和 Express 的 Sui 区块链地址分析 API 服务，采用模块化架构和装饰器模式，提供地址交易查询和 Move 函数调用者分析功能。每个功能模块独立组织，便于维护和扩展。

## ✨ 主要特性

- 🏗️ **模块化架构**: 按功能模块组织，每个模块独立文件夹
- 🔍 **地址交易查询**: 查询指定 Sui 地址的交易哈希记录
- ⏰ **时间范围过滤**: 支持按时间范围筛选交易记录
- 📊 **数量限制**: 可自定义返回的交易数量
- 🚀 **Move 函数调用者查询**: 查询特定 Move 函数的调用者信息
- 💉 **依赖注入**: 基于装饰器的依赖注入系统
- 🎨 **装饰器模式**: 使用装饰器简化代码，提高可读性
- 🔒 **类型安全**: 完整的 TypeScript 类型定义
- 🛡️ **安全防护**: 集成 Helmet 安全中间件
- 🌐 **跨域支持**: 内置 CORS 支持
- 📝 **详细日志**: 完整的请求和错误日志记录

## 🛠️ 技术栈

- **Node.js** + **TypeScript**
- **Express.js** - Web 框架
- **装饰器模式** - 元数据驱动开发
- **依赖注入** - 基于装饰器的DI系统
- **CORS** - 跨域资源共享
- **Helmet** - 安全中间件
- **dotenv** - 环境变量管理

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建项目

```bash
npm run build
```

### 生产模式

```bash
npm start
```

服务将在 `http://localhost:8766` 启动。

## 📁 项目结构

```
src/
├── modules/                    # 功能模块
│   ├── address/               # 地址分析模块
│   │   ├── address.service.ts     # 地址服务
│   │   └── address.controller.ts  # 地址控制器
│   ├── health/                # 健康检查模块
│   │   ├── health.service.ts      # 健康检查服务
│   │   └── health.controller.ts   # 健康检查控制器
│   └── common/                # 通用模块
│       ├── error-handler.middleware.ts    # 错误处理中间件
│       └── request-logger.middleware.ts   # 请求日志中间件
├── shared/                    # 共享模块
│   ├── decorators/            # 装饰器系统
│   │   ├── injectable.ts          # @Injectable 装饰器
│   │   ├── controller.ts          # @Controller 装饰器
│   │   ├── routes.ts              # 路由装饰器 (@Get, @Post 等)
│   │   └── inject.ts              # @Inject 装饰器
│   ├── types/                 # 类型定义
│   │   └── service-identifiers.ts # 服务标识符
│   ├── container.ts           # 依赖注入容器
│   └── route-registry.ts      # 路由注册器
├── app.ts                    # 应用主文件
└── index.ts                  # 入口文件
```

## 📚 API 接口文档

### 基础信息

- **基础 URL**: `http://localhost:8766`
- **内容类型**: `application/json`
- **字符编码**: `UTF-8`

### 健康检查

#### GET /health

检查服务健康状态。

**响应示例**:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

### 地址交易查询

#### GET /check/address/transaction-hashes

查询指定地址的交易哈希记录。

**请求参数**:

| 参数名 | 类型 | 必需 | 描述 | 示例 |
|--------|------|------|------|------|
| address | string | 是 | Sui 地址 | `0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS` |
| startTime | string | 否 | 开始时间 (ISO 8601) | `2024-01-01T00:00:00Z` |
| endTime | string | 否 | 结束时间 (ISO 8601) | `2024-01-31T23:59:59Z` |
| limit | number | 否 | 返回数量限制 (不传则返回所有) | `50` |

**响应示例**:

```json
{
  "success": true,
  "data": {
    "address": "0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS",
    "totalHashes": 25,
    "transactionHashes": [
      "0x1234567890abcdef...",
      "0xabcdef1234567890...",
      "..."
    ],
    "timeRange": {
      "startTime": "2024-01-01T00:00:00.000Z",
      "endTime": "2024-01-31T23:59:59.000Z"
    }
  }
}
```

### Move 函数调用者查询

#### GET /check/address/move-function-callers

查询特定 Move 函数的调用者信息。

**请求参数**:

| 参数名 | 类型 | 必需 | 描述 | 示例 |
|--------|------|------|------|------|
| packageId | string | 是 | Move 包 ID | `0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244` |
| module | string | 是 | 模块名称 | `pool` |
| function | string | 是 | 函数名称 | `borrow_flashloan_base` |
| limit | number | 否 | 返回数量限制 (不传则返回所有) | `100` |

**响应示例**:

```json
{
  "success": true,
  "data": {
    "packageId": "0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244",
    "module": "pool",
    "function": "borrow_flashloan_base",
    "limit": 50,
    "totalTransactions": 150,
    "uniqueCallers": 25,
    "callers": [
      {
        "address": "0x1234567890abcdef...",
        "count": 10
      },
      {
        "address": "0xabcdef1234567890...",
        "count": 8
      }
    ]
  }
}
```

## 💻 使用示例

### 查询地址所有交易

```bash
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS"
```

### 查询时间范围内的交易

```bash
curl "http://localhost:8766/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&startTime=2024-01-01T00:00:00Z&endTime=2024-01-31T23:59:59Z"
```

### 查询 Move 函数调用者

```bash
curl "http://localhost:8766/check/address/move-function-callers?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base"
```

## 🏗️ 架构设计

### 模块化设计

- **地址模块 (address/)**: 处理地址相关的业务逻辑
- **健康检查模块 (health/)**: 提供系统健康状态检查
- **通用模块 (common/)**: 提供跨模块的通用功能
- **共享模块 (shared/)**: 提供装饰器、容器等基础设施

### 装饰器系统

- **@Injectable()**: 标记可注入的服务
- **@Controller(path)**: 标记控制器并定义路由前缀
- **@Get(path)**, **@Post(path)** 等: 定义HTTP路由
- **@Inject(identifier)**: 注入依赖

### 依赖注入

```typescript
@Injectable(SERVICE_IDENTIFIERS.ADDRESS_SERVICE)
export class AddressService {
  // 服务实现
}

@Controller('/check/address')
@Injectable()
export class AddressController {
  constructor(
    @Inject(SERVICE_IDENTIFIERS.ADDRESS_SERVICE) private addressService: AddressService
  ) {}
  
  @Get('/transaction-hashes')
  async getTransactionHashes(req: Request, res: Response): Promise<void> {
    // 处理请求
  }
}
```

## 🔧 开发指南

### 添加新模块

1. 在 `src/modules/` 下创建新模块目录
2. 创建服务类，使用 `@Injectable()` 装饰器
3. 创建控制器，使用 `@Controller()` 和路由装饰器
4. 在 `app.ts` 中注册服务

### 添加新装饰器

1. 在 `src/shared/decorators/` 下创建装饰器文件
2. 使用 `reflect-metadata` 存储元数据
3. 在需要的地方导入和使用

## 🧪 测试

```bash
# 运行健康检查
curl http://localhost:8766/health

# 测试地址查询
curl "http://localhost:8766/check/address/transaction-hashes?address=<地址>&limit=10"
```

## 📦 部署

### Docker 部署

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/

EXPOSE 8766

CMD ["node", "dist/index.js"]
```

### 环境变量

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| PORT | 服务端口 | 8766 |
| NODE_ENV | 运行环境 | development |

## 🤝 贡献

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

- 项目链接: [https://github.com/yourusername/sui-address-analyzer](https://github.com/yourusername/sui-address-analyzer)
- 问题反馈: [https://github.com/yourusername/sui-address-analyzer/issues](https://github.com/yourusername/sui-address-analyzer/issues)

## 📝 更新日志

### v2.2.0 (2024-01-15) - 模块化架构版本
- 🏗️ **模块化架构**: 按功能模块组织，每个模块独立文件夹
- 💉 **装饰器系统**: 恢复装饰器功能，支持依赖注入
- 📁 **清晰结构**: 模块化设计，便于维护和扩展
- 🎨 **装饰器模式**: 使用装饰器简化代码，提高可读性
- 🔧 **易于扩展**: 新模块可以独立开发和测试

### v2.1.0 (2024-01-15) - 架构简化版本
- 🏗️ **架构简化**: 移除过度设计，采用简洁的模块化架构
- 📁 **结构优化**: 简化为 controllers、services、middleware 三层结构
- 🚀 **性能提升**: 移除复杂的依赖注入，提升启动速度
- 🔧 **易于维护**: 代码结构更清晰，便于理解和修改

### v2.0.0 (2024-01-15) - 架构重构版本
- 🏗️ **架构重构**: 采用现代化的模块化架构
- 💉 **依赖注入**: 集成 Inversify 依赖注入系统
- 🎨 **装饰器模式**: 使用装饰器简化代码
- 🔒 **类型安全**: 完整的 TypeScript 类型定义
- 📁 **模块化**: 清晰的分层和职责分离
- 🛡️ **错误处理**: 统一的错误处理和日志记录

### v1.0.0 (2024-01-15) - 初始版本
- ✨ 初始版本发布
- 🔍 支持地址交易哈希查询
- ⏰ 支持时间范围过滤
- 🚀 支持 Move 函数调用者查询
- 🛡️ 集成安全中间件
- 📝 完整的 API 文档