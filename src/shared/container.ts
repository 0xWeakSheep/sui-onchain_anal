import 'reflect-metadata';
import { getInjections } from './decorators/inject';

/**
 * 简单的依赖注入容器
 */
export class Container {
  private services = new Map<string | symbol, any>();

  /**
   * 注册服务
   */
  register<T>(identifier: string | symbol, service: new (...args: any[]) => T): void {
    this.services.set(identifier, service);
  }

  /**
   * 获取服务实例
   */
  get<T>(identifier: string | symbol): T {
    const ServiceClass = this.services.get(identifier);
    if (!ServiceClass) {
      throw new Error(`Service ${String(identifier)} not found`);
    }

    // 创建实例并自动注入依赖
    return this.createInstance(ServiceClass);
  }

  /**
   * 创建实例并自动注入依赖
   */
  private createInstance<T>(constructor: new (...args: any[]) => T): T {
    // 获取注入依赖
    const injections = getInjections(constructor);
    
    // 准备构造函数参数
    const args: any[] = [];
    injections.forEach(injection => {
      args[injection.parameterIndex] = this.get(injection.identifier);
    });

    // 创建实例
    return new constructor(...args);
  }

  /**
   * 检查服务是否已注册
   */
  has(identifier: string | symbol): boolean {
    return this.services.has(identifier);
  }
}

// 创建全局容器实例
export const container = new Container();
