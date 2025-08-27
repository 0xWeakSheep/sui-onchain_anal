import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { addressController } from './check/addressController';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8766;

// 中间件
app.use(helmet()); // 安全头
app.use(cors()); // 跨域支持
app.use(express.json()); // JSON解析
app.use(express.urlencoded({ extended: true })); // URL编码解析

// 路由
app.use('/check/address', addressController);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 根路径
app.get('/', (req, res) => {
  res.json({ 
    message: 'Sui地址交易哈希查询API服务',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      transactionHashes: '/check/address/transaction-hashes?address=<地址>&[startTime=<开始时间>]&[endTime=<结束时间>]&[limit=<数量>]',
      moveFunctionCallers: '/check/address/move-function-callers?packageId=<包ID>&module=<模块名>&function=<函数名>&[limit=<数量>]'
    },
    examples: [
      {
        description: '查询指定地址的所有交易哈希（默认100条）',
        url: '/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS'
      },
      {
        description: '查询指定时间范围内的交易哈希',
        url: '/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&startTime=2024-01-01T00:00:00Z&endTime=2024-01-31T23:59:59Z'
      },
      {
        description: '查询指定数量的交易哈希',
        url: '/check/address/transaction-hashes?address=0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS&limit=50'
      },
      {
        description: '查询DeepBook闪电贷函数调用者（默认50条）',
        url: '/check/address/move-function-callers?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base'
      },
      {
        description: '查询指定数量的Move函数调用者',
        url: '/check/address/move-function-callers?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base&limit=100'
      }
    ],
    note: '时间参数 startTime 和 endTime 是可选的，如果不提供则返回所有交易。Move函数查询需要提供完整的packageId、module和function参数。'
  });
});

// 错误处理中间件
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('错误:', err);
  res.status(500).json({ 
    error: '服务器内部错误',
    message: err.message 
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在端口 ${PORT}`);
  console.log(`📊 健康检查: http://localhost:${PORT}/health`);
  console.log(`🔍 交易哈希查询: http://localhost:${PORT}/check/address/transaction-hashes`);
  console.log(`⚡ Move函数调用者查询: http://localhost:${PORT}/check/address/move-function-callers`);
  console.log(`📖 API文档: http://localhost:${PORT}/`);
});
