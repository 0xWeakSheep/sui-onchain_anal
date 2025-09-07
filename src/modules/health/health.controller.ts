import 'reflect-metadata';
import { Request, Response } from 'express';
import { HealthService } from './health.service';

/**
 * 健康检查控制器
 */
export class HealthController {
  constructor(private healthService: HealthService) {}

  /**
   * 健康检查端点
   */
  async getHealth(req: Request, res: Response): Promise<void> {
    try {
      const healthStatus = this.healthService.getHealthStatus();
      res.json(healthStatus);
    } catch (error) {
      console.error('健康检查错误:', error);
      res.status(500).json({
        status: 'ERROR',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : '未知错误'
      });
    }
  }
}
