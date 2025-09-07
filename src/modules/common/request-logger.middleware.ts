import { Request, Response, NextFunction } from 'express';

/**
 * 请求日志中间件
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  
  // 记录请求开始
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - 开始处理`);
  
  // 监听响应结束
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const statusColor = status >= 400 ? '\x1b[31m' : status >= 300 ? '\x1b[33m' : '\x1b[32m';
    const resetColor = '\x1b[0m';
    
    console.log(
      `${statusColor}[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${status} - ${duration}ms${resetColor}`
    );
  });
  
  next();
}
