import 'reflect-metadata';

/**
 * 控制器装饰器
 * 用于标记控制器类并定义路由前缀
 */
export function Controller(path: string = '') {
  return function <T extends new (...args: any[]) => {}>(target: T) {
    // 存储路由路径元数据
    Reflect.defineMetadata('controller:path', path, target);
    
    // 标记为控制器
    Reflect.defineMetadata('controller:isController', true, target);
    
    return target;
  };
}

/**
 * 获取控制器路由路径
 */
export function getControllerPath(target: any): string {
  return Reflect.getMetadata('controller:path', target) || '';
}

/**
 * 检查是否为控制器
 */
export function isController(target: any): boolean {
  return Reflect.getMetadata('controller:isController', target) || false;
}
