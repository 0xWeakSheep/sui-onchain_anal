import 'reflect-metadata';
import { Request, Response } from 'express';
import { StatisticsService } from './statistics.service';
import {
  CreateCallStatisticsInput,
  UpdateCallStatisticsInput,
  CallStatisticsFilter,
  CallStatisticsPagination
} from './models/call-statistics.model';

/**
 * 统计控制器 - 处理统计相关的HTTP请求
 */
export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}

  /**
   * 记录调用统计
   * POST /statistics/record
   */
  async recordCallStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { address, packageId, module, function: functionName, incrementCount } = req.body;

      // 参数验证
      if (!address || typeof address !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的调用者地址'
        });
        return;
      }

      if (!packageId || typeof packageId !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的包ID'
        });
        return;
      }

      if (!module || typeof module !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的模块名'
        });
        return;
      }

      if (!functionName || typeof functionName !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的函数名'
        });
        return;
      }

      // 记录统计
      const input: UpdateCallStatisticsInput = {
        address: address.trim(),
        packageId: packageId.trim(),
        module: module.trim(),
        function: functionName.trim(),
        incrementCount: incrementCount && typeof incrementCount === 'number' ? incrementCount : 1
      };

      const result = await this.statisticsService.recordCallStatistics(input);

      res.json({
        success: true,
        message: '调用统计记录成功',
        data: result
      });

    } catch (error) {
      console.error('记录调用统计错误:', error);
      res.status(500).json({
        error: '记录失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 查询调用统计
   * GET /statistics
   */
  async getCallStatistics(req: Request, res: Response): Promise<void> {
    try {
      const {
        address,
        packageId,
        module,
        function: functionName,
        minCount,
        maxCount,
        startTime,
        endTime,
        page,
        limit,
        sortBy,
        sortOrder
      } = req.query;

      // 构建过滤器
      const filter: CallStatisticsFilter = {};
      
      if (address && typeof address === 'string') {
        filter.address = address.trim();
      }
      if (packageId && typeof packageId === 'string') {
        filter.packageId = packageId.trim();
      }
      if (module && typeof module === 'string') {
        filter.module = module.trim();
      }
      if (functionName && typeof functionName === 'string') {
        filter.function = functionName.trim();
      }
      if (minCount && typeof minCount === 'string') {
        const parsed = parseInt(minCount);
        if (!isNaN(parsed)) filter.minCount = parsed;
      }
      if (maxCount && typeof maxCount === 'string') {
        const parsed = parseInt(maxCount);
        if (!isNaN(parsed)) filter.maxCount = parsed;
      }
      if (startTime && typeof startTime === 'string') {
        const date = new Date(startTime);
        if (!isNaN(date.getTime())) filter.startTime = date;
      }
      if (endTime && typeof endTime === 'string') {
        const date = new Date(endTime);
        if (!isNaN(date.getTime())) filter.endTime = date;
      }

      // 构建分页参数
      const pagination: CallStatisticsPagination = {};
      
      if (page && typeof page === 'string') {
        const parsed = parseInt(page);
        if (!isNaN(parsed) && parsed > 0) pagination.page = parsed;
      }
      if (limit && typeof limit === 'string') {
        const parsed = parseInt(limit);
        if (!isNaN(parsed) && parsed > 0) pagination.limit = parsed;
      }
      if (sortBy && typeof sortBy === 'string') {
        const validSortFields = ['address', 'packageId', 'module', 'function', 'count', 'createdAt', 'updatedAt', 'lastCalledAt'];
        if (validSortFields.includes(sortBy)) {
          pagination.sortBy = sortBy as any;
        }
      }
      if (sortOrder && typeof sortOrder === 'string') {
        if (sortOrder === 'asc' || sortOrder === 'desc') {
          pagination.sortOrder = sortOrder;
        }
      }

      // 查询数据
      const result = await this.statisticsService.getCallStatistics(filter, pagination);

      res.json({
        success: true,
        message: '查询成功',
        ...result
      });

    } catch (error) {
      console.error('查询调用统计错误:', error);
      res.status(500).json({
        error: '查询失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取统计汇总信息
   * GET /statistics/summary
   */
  async getStatisticsSummary(req: Request, res: Response): Promise<void> {
    try {
      const summary = await this.statisticsService.getStatisticsSummary();

      res.json({
        success: true,
        message: '获取汇总信息成功',
        data: summary
      });

    } catch (error) {
      console.error('获取统计汇总信息错误:', error);
      res.status(500).json({
        error: '获取失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取特定地址的统计信息
   * GET /statistics/address/:address
   */
  async getAddressStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { address } = req.params;

      // 参数验证
      if (!address || typeof address !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的地址参数'
        });
        return;
      }

      const result = await this.statisticsService.getAddressStatistics(address);

      res.json({
        success: true,
        message: '获取地址统计信息成功',
        data: {
          address,
          totalRecords: result.length,
          totalCalls: result.reduce((sum, record) => sum + record.count, 0),
          records: result
        }
      });

    } catch (error) {
      console.error('获取地址统计信息错误:', error);
      res.status(500).json({
        error: '获取失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取特定函数的统计信息
   * GET /statistics/function
   */
  async getFunctionStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { packageId, module, function: functionName } = req.query;

      // 参数验证
      if (!packageId || typeof packageId !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的包ID'
        });
        return;
      }

      if (!module || typeof module !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的模块名'
        });
        return;
      }

      if (!functionName || typeof functionName !== 'string') {
        res.status(400).json({
          error: '参数错误',
          message: '请提供有效的函数名'
        });
        return;
      }

      const result = await this.statisticsService.getFunctionStatistics(
        packageId.trim(),
        module.trim(),
        functionName.trim()
      );

      res.json({
        success: true,
        message: '获取函数统计信息成功',
        data: {
          packageId,
          module,
          function: functionName,
          totalRecords: result.length,
          totalCalls: result.reduce((sum, record) => sum + record.count, 0),
          uniqueCallers: new Set(result.map(r => r.address)).size,
          records: result
        }
      });

    } catch (error) {
      console.error('获取函数统计信息错误:', error);
      res.status(500).json({
        error: '获取失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 清空统计数据（用于测试）
   * DELETE /statistics
   */
  async clearStatistics(req: Request, res: Response): Promise<void> {
    try {
      await this.statisticsService.clearStatistics();

      res.json({
        success: true,
        message: '统计数据已清空'
      });

    } catch (error) {
      console.error('清空统计数据错误:', error);
      res.status(500).json({
        error: '清空失败',
        message: error instanceof Error ? error.message : '未知错误'
      });
    }
  }
}