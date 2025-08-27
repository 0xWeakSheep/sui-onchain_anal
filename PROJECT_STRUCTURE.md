# 项目结构说明

## 📁 重构后的目录结构

```
sui/
├── src/
│   ├── check/                    # 检查模块目录 (原controllers)
│   │   ├── addressController.ts  # 地址分析控制器
│   │   └── addressService.ts     # 地址分析业务逻辑服务
│   ├── types/                    # TypeScript类型定义
│   │   └── index.ts
│   └── index.ts                  # 主入口文件
├── scripts/                      # 启动脚本目录
│   ├── start.sh                  # 智能启动脚本
│   └── README.md                 # 启动脚本使用说明
├── package.json                  # 项目配置
├── tsconfig.json                 # TypeScript配置
├── env.example                   # 环境变量示例
├── README.md                     # 项目说明文档
├── USAGE.md                      # API使用说明
├── PROJECT_STRUCTURE.md          # 项目结构说明 (本文件)
└── .gitignore                    # Git忽略文件
```

## 🔄 重构说明

### 主要变更
1. **目录重命名**: `controllers/` → `check/`
2. **代码分离**: 将原来的单一文件拆分为两个文件
3. **职责分离**: Controller负责路由，Service负责业务逻辑

### 文件职责

#### `addressController.ts` - 控制器层
- **职责**: 处理HTTP请求和响应
- **功能**: 
  - 参数验证
  - 请求路由
  - 响应格式化
  - 错误处理

#### `addressService.ts` - 服务层
- **职责**: 实现业务逻辑
- **功能**:
  - Sui客户端管理
  - 交易数据获取
  - 数据分析处理
  - 业务规则实现

## 🎯 架构优势

### 1. 职责分离
- **Controller**: 专注于HTTP层面的处理
- **Service**: 专注于业务逻辑实现
- **Types**: 专注于类型定义

### 2. 代码复用
- Service层的函数可以被多个Controller调用
- 业务逻辑与HTTP处理解耦

### 3. 易于维护
- 业务逻辑变更不影响路由层
- 路由变更不影响业务逻辑
- 便于单元测试

### 4. 扩展性
- 可以轻松添加新的Controller
- 可以轻松添加新的Service
- 便于添加中间件和验证

## 🔧 导入关系

```
index.ts
  ↓
addressController.ts (路由处理)
  ↓
addressService.ts (业务逻辑)
  ↓
@mysten/sui (Sui SDK)
```

## 📝 注意事项

1. **业务逻辑保持不变**: 所有原有的功能逻辑都完整保留
2. **API接口不变**: 外部调用方式完全一致
3. **性能无影响**: 重构不影响服务性能
4. **向后兼容**: 所有现有功能正常工作

## 🚀 使用方式

重构后的使用方式与之前完全相同：

```bash
# 启动服务
./scripts/start.sh

# 调用API
curl "http://localhost:8766/api/address/analyze?address=0x..."
```

## 🔍 验证重构

重构完成后，所有功能都经过测试验证：
- ✅ 服务启动正常
- ✅ 健康检查正常
- ✅ 地址分析API正常
- ✅ 业务逻辑完整保留

