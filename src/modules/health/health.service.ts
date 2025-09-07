import 'reflect-metadata';
import { Injectable } from '../../shared/decorators/injectable';
import { SERVICE_IDENTIFIERS } from '../../shared/types/service-identifiers';

/**
 * 健康检查服务
 */
@Injectable(SERVICE_IDENTIFIERS.HEALTH_SERVICE)
export class HealthService {
  private readonly startTime = Date.now();

  /**
   * 获取健康状态
   */
  getHealthStatus(): {
    status: string;
    timestamp: string;
    uptime: number;
    version: string;
  } {
    const now = Date.now();
    const uptime = now - this.startTime;

    return {
      status: 'OK',
      timestamp: new Date(now).toISOString(),
      uptime: Math.floor(uptime / 1000), // 转换为秒
      version: '1.0.0'
    };
  }
}
