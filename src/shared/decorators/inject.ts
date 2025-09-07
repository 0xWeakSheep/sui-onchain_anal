import 'reflect-metadata';

/**
 * 依赖注入装饰器
 * 用于标记需要注入的依赖
 */
export function Inject(identifier: string | symbol) {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    // 获取现有的注入元数据
    const existingInjections = Reflect.getMetadata('injections', target) || [];
    
    // 添加新的注入
    const newInjection = {
      identifier,
      parameterIndex,
      target: target.constructor
    };
    
    // 存储注入元数据
    Reflect.defineMetadata('injections', [...existingInjections, newInjection], target);
    
    return target;
  };
}

/**
 * 获取类的注入依赖
 */
export function getInjections(target: any): Array<{
  identifier: string | symbol;
  parameterIndex: number;
  target: any;
}> {
  return Reflect.getMetadata('injections', target) || [];
}
