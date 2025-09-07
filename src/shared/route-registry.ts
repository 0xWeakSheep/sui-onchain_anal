import 'reflect-metadata';
import { Router } from 'express';
import { getControllerPath, isController } from './decorators/controller';
import { getRoutes } from './decorators/routes';
import { container } from './container';

/**
 * 路由注册器
 * 自动注册控制器和路由
 */
export class RouteRegistry {
  private app: any;
  private router: Router;

  constructor(app: any) {
    this.app = app;
    this.router = Router();
  }

  /**
   * 注册控制器
   */
  registerController(ControllerClass: any): void {
    if (!isController(ControllerClass)) {
      throw new Error(`Class ${ControllerClass.name} is not a controller`);
    }

    // 获取控制器路径
    const controllerPath = getControllerPath(ControllerClass);
    
    // 创建控制器实例
    const controllerInstance = container.get(ControllerClass.name);
    
    // 获取路由定义
    const routes = getRoutes(ControllerClass);
    
    // 注册每个路由
    routes.forEach(route => {
      const fullPath = controllerPath + route.path;
      const handler = (controllerInstance as any)[route.handler].bind(controllerInstance);
      
      console.log(`注册路由: ${route.method} ${fullPath}`);
      
      // 注册到 Express 路由
      (this.router as any)[route.method.toLowerCase()](fullPath, handler);
    });
  }

  /**
   * 注册多个控制器
   */
  registerControllers(controllers: any[]): void {
    controllers.forEach(controller => this.registerController(controller));
  }

  /**
   * 应用路由到应用
   */
  applyRoutes(): void {
    this.app.use(this.router);
  }
}
