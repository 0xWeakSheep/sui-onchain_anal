import 'reflect-metadata';

/**
 * HTTP 方法装饰器类型
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/**
 * 路由装饰器
 * 用于标记控制器方法并定义HTTP路由
 */
export function Route(method: HttpMethod, path: string = '') {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    // 获取现有的路由元数据
    const existingRoutes = Reflect.getMetadata('routes', target.constructor) || [];
    
    // 添加新路由
    const newRoute = {
      method,
      path,
      handler: propertyKey,
      target: target.constructor
    };
    
    // 存储路由元数据
    Reflect.defineMetadata('routes', [...existingRoutes, newRoute], target.constructor);
    
    return descriptor;
  };
}

/**
 * GET 路由装饰器
 */
export function Get(path: string = '') {
  return Route('GET', path);
}

/**
 * POST 路由装饰器
 */
export function Post(path: string = '') {
  return Route('POST', path);
}

/**
 * PUT 路由装饰器
 */
export function Put(path: string = '') {
  return Route('PUT', path);
}

/**
 * DELETE 路由装饰器
 */
export function Delete(path: string = '') {
  return Route('DELETE', path);
}

/**
 * PATCH 路由装饰器
 */
export function Patch(path: string = '') {
  return Route('PATCH', path);
}

/**
 * 获取控制器的所有路由
 */
export function getRoutes(target: any): Array<{
  method: HttpMethod;
  path: string;
  handler: string;
  target: any;
}> {
  return Reflect.getMetadata('routes', target) || [];
}
