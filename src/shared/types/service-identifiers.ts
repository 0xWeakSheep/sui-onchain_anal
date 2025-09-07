/**
 * 服务标识符
 * 用于依赖注入的标识符常量
 */
export const SERVICE_IDENTIFIERS = {
  // 地址相关服务
  ADDRESS_SERVICE: Symbol('AddressService'),
  
  // 健康检查服务
  HEALTH_SERVICE: Symbol('HealthService'),
  
  // HTTP 客户端服务
  HTTP_CLIENT: Symbol('HttpClient'),
  
  // 统计服务
  STATISTICS_SERVICE: Symbol('StatisticsService'),
} as const;

export type ServiceIdentifier = typeof SERVICE_IDENTIFIERS[keyof typeof SERVICE_IDENTIFIERS];
