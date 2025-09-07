import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// 导入服务
import { AddressService } from './modules/address/address.service';
import { HealthService } from './modules/health/health.service';
import { StatisticsService } from './modules/statistics/statistics.service';

// 导入控制器
import { AddressController } from './modules/address/address.controller';
import { HealthController } from './modules/health/health.controller';
import { StatisticsController } from './modules/statistics/statistics.controller';

// 导入中间件
import { errorHandler, notFoundHandler } from './modules/common/error-handler.middleware';
import { requestLogger } from './modules/common/request-logger.middleware';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8766;

// 设置中间件
function setupMiddleware(): void {
  // 安全中间件
  app.use(helmet());
  
  // CORS 中间件
  app.use(cors());
  
  // 请求日志中间件
  app.use(requestLogger);
  
  // 解析中间件
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  console.log('✅ 中间件配置完成');
}

// 设置路由
function setupRoutes(): void {
  // 创建服务实例
  const addressService = new AddressService();
  const healthService = new HealthService();
  const statisticsService = new StatisticsService();
  
  // 创建控制器实例
  const addressController = new AddressController(addressService);
  const healthController = new HealthController(healthService);
  const statisticsController = new StatisticsController(statisticsService);

  // 注册地址控制器路由
  app.get('/check/address/transaction-hashes', 
    addressController.getTransactionHashes.bind(addressController)
  );
  
  app.get('/check/address/move-function-callers', 
    addressController.getMoveFunctionCallers.bind(addressController)
  );

  // 注册健康检查控制器路由
  app.get('/health', 
    healthController.getHealth.bind(healthController)
  );

  // 注册统计控制器路由
  app.post('/statistics/record',
    statisticsController.recordCallStatistics.bind(statisticsController)
  );
  
  app.get('/statistics',
    statisticsController.getCallStatistics.bind(statisticsController)
  );
  
  app.get('/statistics/summary',
    statisticsController.getStatisticsSummary.bind(statisticsController)
  );
  
  app.get('/statistics/address/:address',
    statisticsController.getAddressStatistics.bind(statisticsController)
  );
  
  app.get('/statistics/function',
    statisticsController.getFunctionStatistics.bind(statisticsController)
  );
  
  app.delete('/statistics',
    statisticsController.clearStatistics.bind(statisticsController)
  );

  // 根路径
  app.get('/', (req, res) => {
    res.json({ 
      message: 'Sui地址交易哈希查询API服务',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        transactionHashes: '/check/address/transaction-hashes?address=<地址>&[startTime=<开始时间>]&[endTime=<结束时间>]',
        moveFunctionCallers: '/check/address/move-function-callers?packageId=<包ID>&module=<模块名>&function=<函数名>',
        statistics: {
          record: 'POST /statistics/record',
          query: '/statistics?[filters]&[pagination]',
          summary: '/statistics/summary',
          address: '/statistics/address/<地址>',
          function: '/statistics/function?packageId=<包ID>&module=<模块名>&function=<函数名>',
          clear: 'DELETE /statistics'
        }
      },
      note: '所有接口默认返回所有结果，无数量限制。时间参数 startTime 和 endTime 是可选的，如果不提供则返回所有交易。Move函数查询需要提供完整的packageId、module和function参数。如需限制数量，可添加limit参数。统计功能用于记录和查询地址调用Move函数的次数统计，暂时使用内存存储，未来可集成MongoDB。',
      examples: [
        {
          description: '查询指定地址的所有交易哈希（无限制）',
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
          description: '查询DeepBook闪电贷函数调用者（无限制）',
          url: '/check/address/move-function-callers?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base'
        },
        {
          description: '查询指定数量的Move函数调用者',
          url: '/check/address/move-function-callers?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base&limit=100'
        },
        {
          description: '记录调用统计（POST请求）',
          url: '/statistics/record',
          method: 'POST',
          body: {
            address: '0x1234567890abcdef1234567890abcdef12345678',
            packageId: '0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244',
            module: 'pool',
            function: 'borrow_flashloan_base',
            incrementCount: 1
          }
        },
        {
          description: '查询所有调用统计',
          url: '/statistics?page=1&limit=10&sortBy=count&sortOrder=desc'
        },
        {
          description: '获取统计汇总信息',
          url: '/statistics/summary'
        },
        {
          description: '查询特定地址的统计信息',
          url: '/statistics/address/0x1234567890abcdef1234567890abcdef12345678'
        },
        {
          description: '查询特定函数的统计信息',
          url: '/statistics/function?packageId=0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244&module=pool&function=borrow_flashloan_base'
        }
      ]
    });
  });

  console.log('✅ 路由配置完成');
}

// 设置错误处理
function setupErrorHandling(): void {
  // 404 处理
  app.use('*', notFoundHandler);
  
  // 错误处理中间件
  app.use(errorHandler);

  console.log('✅ 错误处理配置完成');
}

// 启动应用
function startApp(): void {
  // 配置应用
  setupMiddleware();
  setupRoutes();
  setupErrorHandling();
  
  // 启动服务器
  app.listen(PORT, () => {
    console.log(`🚀 服务器运行在端口 ${PORT}`);
    console.log(`📊 健康检查: http://localhost:${PORT}/health`);
    console.log(`🔍 交易哈希查询: http://localhost:${PORT}/check/address/transaction-hashes`);
    console.log(`⚡ Move函数调用者查询: http://localhost:${PORT}/check/address/move-function-callers`);
    console.log(`📈 统计API: http://localhost:${PORT}/statistics`);
    console.log(`📋 统计汇总: http://localhost:${PORT}/statistics/summary`);
    console.log(`📖 API文档: http://localhost:${PORT}/`);
  });
}

// 启动应用
startApp();

export default app;