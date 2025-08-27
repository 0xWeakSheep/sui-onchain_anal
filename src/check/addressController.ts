import { Request, Response, Router } from 'express';
import { getAddressTransactionHashes, getMoveFunctionCallers } from './addressService';

const router = Router();

// 获取地址在指定时间范围内的交易哈希接口
router.get('/transaction-hashes', async (req: Request, res: Response) => {
  try {
    const { address, startTime, endTime, limit = 100 } = req.query;

    // 参数验证
    if (!address || typeof address !== 'string') {
      return res.status(400).json({
        error: '缺少必要参数',
        message: '请提供有效的Sui地址'
      });
    }

    // 时间参数验证和转换（可选）
    let startTimestamp: number | undefined;
    let endTimestamp: number | undefined;

    if (startTime && endTime) {
      startTimestamp = new Date(startTime as string).getTime();
      endTimestamp = new Date(endTime as string).getTime();
      
      if (isNaN(startTimestamp) || isNaN(endTimestamp)) {
        return res.status(400).json({
          error: '时间格式错误',
          message: '时间格式应为ISO 8601标准格式，例如: 2024-01-01T00:00:00Z'
        });
      }

      if (startTimestamp >= endTimestamp) {
        return res.status(400).json({
          error: '时间范围错误',
          message: '开始时间必须早于结束时间'
        });
      }
    }

    // 获取地址的交易哈希
    const transactionHashes = await getAddressTransactionHashes(
      address as string,
      startTimestamp,
      endTimestamp,
      parseInt(limit as string)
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
});

// 查询特定Move函数的调用者接口
router.get('/move-function-callers', async (req: Request, res: Response) => {
  try {
    const { packageId, module, function: functionName, limit = 50 } = req.query;

    // 参数验证
    if (!packageId || typeof packageId !== 'string') {
      return res.status(400).json({
        error: '缺少必要参数',
        message: '请提供有效的packageId'
      });
    }

    if (!module || typeof module !== 'string') {
      return res.status(400).json({
        error: '缺少必要参数',
        message: '请提供有效的module名称'
      });
    }

    if (!functionName || typeof functionName !== 'string') {
      return res.status(400).json({
        error: '缺少必要参数',
        message: '请提供有效的function名称'
      });
    }

    // 获取Move函数调用者
    const result = await getMoveFunctionCallers(
      packageId as string,
      module as string,
      functionName as string,
      parseInt(limit as string)
    );

    // 返回结果
    res.json({
      success: true,
      data: {
        packageId,
        module,
        function: functionName,
        limit: parseInt(limit as string),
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
});

export { router as addressController };

