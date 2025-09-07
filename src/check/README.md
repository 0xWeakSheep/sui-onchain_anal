# Check API 接口文档

## 地址交易哈希查询

### GET `/check/address/transaction-hashes`

**输入参数:**
- `address` (必需): Sui地址
- `startTime` (可选): 开始时间 (ISO 8601格式)
- `endTime` (可选): 结束时间 (ISO 8601格式)  
- `limit` (可选): 返回数量，默认100，最大1000

**输出:**
```json
{
  "success": true,
  "data": {
    "address": "地址",
    "totalHashes": 数量,
    "transactionHashes": ["哈希1", "哈希2"],
    "timeRange": {
      "startTime": "开始时间",
      "endTime": "结束时间"
    }
  }
}
```

## Move函数调用者查询

### GET `/check/move-function/callers`

**输入参数:**
- `packageId` (必需): 包ID
- `module` (必需): 模块名
- `functionName` (必需): 函数名
- `limit` (可选): 返回数量，默认50

**输出:**
```json
{
  "success": true,
  "data": {
    "callers": [
      {
        "address": "调用者地址",
        "count": 调用次数
      }
    ],
    "totalTransactions": 总交易数
  }
}
```
