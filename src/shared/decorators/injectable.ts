import 'reflect-metadata';

/**
 * 标记类为可注入的服务
 * 使用 @Injectable() 装饰器标记服务类
 */
export function Injectable(identifier?: string | symbol) {
  return function <T extends new (...args: any[]) => {}>(target: T) {
    // 存储服务标识符
    if (identifier) {
      Reflect.defineMetadata('custom:identifier', identifier, target);
    }
    
    // 标记为可注入
    Reflect.defineMetadata('injectable', true, target);
    
    return target;
  };
}
