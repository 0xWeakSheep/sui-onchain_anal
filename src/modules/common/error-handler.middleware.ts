import { Request, Response, NextFunction } from 'express';

/**
 * 错误处理中间件
 */
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  console.error('错误:', err);
  
  res.status(500).json({ 
    error: '服务器内部错误',
    message: err.message,
    timestamp: new Date().toISOString()
  });
}

/**
 * 404处理中间件
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ 
    error: '接口不存在',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });
}
