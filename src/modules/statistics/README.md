# 调用统计模块 (Statistics Module)

## 功能概述

统计模块用于记录和查询地址调用Move函数的次数统计。主要功能：

- **记录调用统计**: 某地址调用某包某方法，如果已存在记录则调用次数+1，否则创建新记录设为1
- **查询统计数据**: 支持多维度过滤查询统计信息
- **汇总统计**: 提供整体统计汇总信息，包括Top调用者、Top函数等
- **地址统计**: 查询特定地址的所有调用统计
- **函数统计**: 查询特定函数的所有调用者统计

## 数据模型

### ICallStatistics (调用统计记录)

```typescript
interface ICallStatistics {
  _id?: string;           // MongoDB文档ID
  address: string;        // 调用者地址
  packageId: string;      // 包ID
  module: string;         // 模块名
  function: string;       // 函数名
  count: number;          // 调用次数
  createdAt: Date;        // 创建时间
  updatedAt: Date;        // 最后更新时间
  lastCalledAt: Date;     // 最后调用时间
}
```

## API接口

### 1. 记录调用统计

**POST** `/statistics/record`

记录或更新调用统计，如果记录存在则次数+1，否则创建新记录。

**请求体:**
```json
{
  "address": "0x1234567890abcdef1234567890abcdef12345678",
  "packageId": "0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244",
  "module": "pool",
  "function": "borrow_flashloan_base",
  "incrementCount": 1  // 可选，默认为1
}
```

**响应:**
```json
{
  "success": true,
  "message": "调用统计记录成功",
  "data": {
    "_id": "1",
    "address": "0x1234567890abcdef1234567890abcdef12345678",
    "packageId": "0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244",
    "module": "pool",
    "function": "borrow_flashloan_base",
    "count": 1,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "lastCalledAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. 查询调用统计

**GET** `/statistics`

查询调用统计数据，支持多种过滤条件和分页。

**查询参数:**
- `address`: 调用者地址
- `packageId`: 包ID
- `module`: 模块名
- `function`: 函数名
- `minCount`: 最小调用次数
- `maxCount`: 最大调用次数
- `startTime`: 开始时间 (ISO 8601)
- `endTime`: 结束时间 (ISO 8601)
- `page`: 页码 (默认1)
- `limit`: 每页数量 (默认10)
- `sortBy`: 排序字段 (count, createdAt, updatedAt等)
- `sortOrder`: 排序方向 (asc/desc, 默认desc)

**示例:**
```
GET /statistics?page=1&limit=10&sortBy=count&sortOrder=desc&minCount=5
```

**响应:**
```json
{
  "success": true,
  "message": "查询成功",
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

### 3. 获取统计汇总

**GET** `/statistics/summary`

获取整体统计汇总信息。

**响应:**
```json
{
  "success": true,
  "message": "获取汇总信息成功",
  "data": {
    "totalRecords": 150,
    "totalCalls": 2500,
    "uniqueAddresses": 85,
    "uniquePackages": 12,
    "uniqueFunctions": 25,
    "topCallers": [
      {
        "address": "0x...",
        "totalCalls": 100
      }
    ],
    "topFunctions": [
      {
        "packageId": "0x...",
        "module": "pool",
        "function": "swap",
        "totalCalls": 200
      }
    ]
  }
}
```

### 4. 查询地址统计

**GET** `/statistics/address/:address`

查询特定地址的所有调用统计。

**示例:**
```
GET /statistics/address/0x1234567890abcdef1234567890abcdef12345678
```

**响应:**
```json
{
  "success": true,
  "message": "获取地址统计信息成功",
  "data": {
    "address": "0x1234567890abcdef1234567890abcdef12345678",
    "totalRecords": 5,
    "totalCalls": 25,
    "records": [...]
  }
}
```

### 5. 查询函数统计

**GET** `/statistics/function`

查询特定函数的所有调用者统计。

**查询参数:**
- `packageId`: 包ID (必需)
- `module`: 模块名 (必需)
- `function`: 函数名 (必需)

**示例:**
```
GET /statistics/function?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=swap
```

### 6. 清空统计数据

**DELETE** `/statistics`

清空所有统计数据（仅用于测试）。

## MongoDB设计

### 集合名称
`call_statistics`

### 索引设计
- **唯一复合索引**: `{address: 1, packageId: 1, module: 1, function: 1}`
- **地址索引**: `{address: 1}`
- **包索引**: `{packageId: 1}`
- **函数索引**: `{packageId: 1, module: 1, function: 1}`
- **调用次数索引**: `{count: -1}`
- **时间索引**: `{createdAt: 1}`, `{updatedAt: 1}`, `{lastCalledAt: -1}`

### 数据验证
- 所有字符串字段不能为空
- `count` 必须是大于0的整数
- 所有时间字段必须是有效的Date类型

## 实现状态

### 当前状态
✅ **完成** - 已实现基于内存存储的完整功能
- 数据模型定义
- 服务类业务逻辑
- 控制器HTTP接口
- MongoDB Schema设计
- API文档和示例

### 未来计划
🔄 **待实现** - MongoDB集成
- 安装MongoDB驱动 (`mongodb` 或 `mongoose`)
- 实现数据库连接配置
- 替换内存存储为真实数据库操作
- 添加数据库连接健康检查
- 实现数据库索引创建
- 添加数据库错误处理

## 使用示例

### 记录调用统计
```bash
curl -X POST http://localhost:8766/statistics/record \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x1234567890abcdef1234567890abcdef12345678",
    "packageId": "0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244",
    "module": "pool",
    "function": "swap"
  }'
```

### 查询统计数据
```bash
# 查询所有统计（分页）
curl "http://localhost:8766/statistics?page=1&limit=10"

# 查询特定地址的统计
curl "http://localhost:8766/statistics?address=0x1234...&sortBy=count&sortOrder=desc"

# 查询调用次数大于10的记录
curl "http://localhost:8766/statistics?minCount=10"
```

### 获取汇总信息
```bash
curl "http://localhost:8766/statistics/summary"
```

## 错误处理

所有API都返回标准的错误响应格式：

```json
{
  "error": "错误类型",
  "message": "具体错误信息"
}
```

常见错误：
- 400: 参数错误或缺失
- 500: 服务器内部错误

## 性能考虑

1. **索引优化**: 设计了多个索引以支持常见查询场景
2. **分页查询**: 避免返回大量数据导致的性能问题
3. **内存存储**: 当前使用Map进行内存存储，查询效率高
4. **未来MongoDB**: 计划使用MongoDB的聚合管道进行高效统计查询