# Sui地址分析API使用说明

## 🚀 服务状态

✅ **服务已成功启动并运行在端口 8766**

## 📍 API端点

### 1. 健康检查
```bash
GET /health
```
**响应示例:**
```json
{
  "status": "OK",
  "timestamp": "2025-08-26T15:46:02.435Z"
}
```

### 2. 服务信息
```bash
GET /
```
**响应示例:**
```json
{
  "message": "Sui地址分析API服务",
  "version": "1.0.0",
  "endpoints": {
    "health": "/health",
    "addressAnalysis": "/api/address/analyze"
  }
}
```

### 3. 地址分析 (主要功能)
```bash
GET /api/address/analyze?address={地址}&startTime={开始时间}&endTime={结束时间}&limit={限制数量}
```

#### 参数说明
- `address` (必需): Sui地址，格式为0x开头的64位十六进制字符串
- `startTime` (可选): 开始时间，ISO 8601格式，如：2024-01-01T00:00:00Z
- `endTime` (可选): 结束时间，ISO 8601格式，如：2024-01-31T23:59:59Z
- `limit` (可选): 返回交易数量限制，默认100，最大1000

#### 使用示例

**基本用法:**
```bash
curl --noproxy localhost "http://localhost:8766/api/address/analyze?address=0x0000000000000000000000000000000000000000000000000000000000000006"
```

**带时间范围:**
```bash
curl --noproxy localhost "http://localhost:8766/api/address/analyze?address=0x0000000000000000000000000000000000000000000000000000000000000006&startTime=2024-01-01T00:00:00Z&endTime=2024-12-31T23:59:59Z"
```

**限制返回数量:**
```bash
curl --noproxy localhost "http://localhost:8766/api/address/analyze?address=0x0000000000000000000000000000000000000000000000000000000000000006&limit=50"
```

## 🔧 技术实现

### 基于官方文档的优化
根据 [Sui官方文档](https://docs.sui.io/guides/developer/getting-started/data-serving#current-data-access-interfaces)，我们使用了：

1. **JSON-RPC接口**: 直接连接到Sui全节点获取数据
2. **正确的API参数**: 包含必需的`cursor`和`order`参数
3. **完整的交易信息**: 获取输入、效果、事件、对象变更和余额变更

### 数据源
- **网络**: Sui主网 (mainnet)
- **数据接口**: Sui Full Node JSON-RPC
- **SDK版本**: @mysten/sui 1.37.4

## 📊 返回数据分析

API返回的数据包含：

1. **基本信息**: 地址、分析时间范围、总交易数
2. **交易类型统计**: 按交易类型分组统计
3. **代币转移分析**: 转入转出统计
4. **时间分布**: 按小时和日期分布
5. **交易金额统计**: 总量、平均值、最大值、最小值

## ⚠️ 注意事项

1. **代理设置**: 如果使用代理，请使用`--noproxy localhost`参数
2. **地址格式**: 必须是有效的Sui地址格式 (0x + 64位十六进制)
3. **时间格式**: 使用ISO 8601标准格式
4. **网络延迟**: 大量交易查询可能需要较长时间
5. **数据限制**: 单次查询最多返回1000条交易记录

## 🧪 测试建议

1. **使用真实地址**: 测试时使用有交易历史的真实Sui地址
2. **逐步测试**: 先测试基本功能，再测试时间过滤
3. **监控日志**: 观察服务日志了解查询状态
4. **性能测试**: 测试不同地址和不同时间范围的查询性能

## 🚀 下一步

- 服务已完全正常运行
- 可以开始使用真实地址进行测试
- 支持生产环境部署
- 可根据需要进一步优化查询性能

