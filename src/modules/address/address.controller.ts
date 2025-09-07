import 'reflect-metadata';
import { Request, Response } from 'express';
import { AddressService } from './address.service';

/**
 * 地址控制器
 */
export class AddressController {
  constructor(private addressService: AddressService) {}

  /**
   * 获取地址在指定时间范围内的交易哈希接口
   */
  async getTransactionHashes(req: Request, res: Response): Promise<void> {
    try {
      const { address, startTime, endTime, limit } = req.query;

      // 参数验证
      if (!address || typeof address !== 'string') {
        res.status(400).json({
          error: '缺少必要参数',
          message: '请提供有效的Sui地址'
        });
        return;
      }

      // 时间参数验证和转换（可选）
      let startTimestamp: number | undefined;
      let endTimestamp: number | undefined;

      if (startTime && endTime) {
        startTimestamp = new Date(startTime as string).getTime();
        endTimestamp = new Date(endTime as string).getTime();
        
        if (isNaN(startTimestamp) || isNaN(endTimestamp)) {
          res.status(400).json({
            error: '时间格式错误',
            message: '时间格式应为ISO 8601标准格式，例如: 2024-01-01T00:00:00Z'
          });
          return;
        }

        if (startTimestamp >= endTimestamp) {
          res.status(400).json({
            error: '时间范围错误',
            message: '开始时间必须早于结束时间'
          });
          return;
        }
      }

      // 获取地址的交易哈希
      const transactionHashes = await this.addressService.getAddressTransactionHashes(
        address as string,
        startTimestamp,
        endTimestamp,
        limit ? parseInt(limit as string) : undefined
      );

      // 构建响应数据
      const responseData: any = {
        address: address,
        totalHashes: transactionHashes.length,
        transactionHashes: transactionHashes
      };

      // 如果指定了时间范围，则添加时间信息
      if (startTimestamp && endTimestamp) {
        responseData.timeRange = {
          startTime: new Date(startTimestamp).toISOString(),
          endTime: new Date(endTimestamp).toISOString()
        };
      } else {
        responseData.timeRange = '未指定时间范围，返回所有交易';
      }

      // 返回结果
      res.json({
        success: true,
        data: responseData
      });

    } catch (error) {
      console.error('获取交易哈希错误:', error);
      res.status(500).json({
        error: '获取失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 查询特定Move函数的调用者接口
   */
  async getMoveFunctionCallers(req: Request, res: Response): Promise<void> {
    try {
      const { packageId, module, function: functionName, limit } = req.query;

      // 参数验证
      if (!packageId || typeof packageId !== 'string') {
        res.status(400).json({
          error: '缺少必要参数',
          message: '请提供有效的packageId'
        });
        return;
      }

      if (!module || typeof module !== 'string') {
        res.status(400).json({
          error: '缺少必要参数',
          message: '请提供有效的module名称'
        });
        return;
      }

      if (!functionName || typeof functionName !== 'string') {
        res.status(400).json({
          error: '缺少必要参数',
          message: '请提供有效的function名称'
        });
        return;
      }

      // 获取Move函数调用者
      const result = await this.addressService.getMoveFunctionCallers(
        packageId as string,
        module as string,
        functionName as string,
        limit ? parseInt(limit as string) : undefined
      );

      // 返回结果
      res.json({
        success: true,
        data: {
          packageId,
          module,
          function: functionName,
          limit: limit ? parseInt(limit as string) : '无限制',
          totalTransactions: result.totalTransactions,
          uniqueCallers: result.callers.length,
          callers: result.callers
        }
      });

    } catch (error) {
      console.error('查询Move函数调用者错误:', error);
      res.status(500).json({
        error: '查询失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }
}
