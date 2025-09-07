import 'reflect-metadata';
import { Injectable } from '../../shared/decorators/injectable';
import { SERVICE_IDENTIFIERS } from '../../shared/types/service-identifiers';

/**
 * 地址服务 - 处理地址相关的业务逻辑
 */
@Injectable(SERVICE_IDENTIFIERS.ADDRESS_SERVICE)
export class AddressService {
  private readonly suiApiUrl = 'https://fullnode.mainnet.sui.io:443';

  /**
   * 获取地址在指定时间范围内的交易哈希
   */
  async getAddressTransactionHashes(
    address: string,
    startTime?: number,
    endTime?: number,
    limit?: number
  ): Promise<string[]> {
    try {
      console.log('查询地址交易哈希:', address);
      
      if (startTime && endTime) {
        console.log('时间范围:', { 
          startTime: new Date(startTime).toISOString(), 
          endTime: new Date(endTime).toISOString() 
        });
      } else {
        console.log('未指定时间范围，将查询所有交易');
      }
      
      // 参数验证
      if (!address || typeof address !== 'string') {
        throw new Error('地址参数无效');
      }
      
      // 使用分页查询获取所有数据
      const allTransactions = await this._fetchAllTransactions({
        filter: {
          ToAddress: address
        }
      }, limit);

      console.log(`获取到 ${allTransactions.length} 条交易记录`);

      // 如果指定了时间范围，则过滤；否则返回所有
      let filteredHashes: string[];
      
      if (startTime && endTime) {
        // 过滤时间范围并提取交易哈希
        filteredHashes = allTransactions
          .filter((tx: any) => {
            const txTimestamp = tx.timestampMs ? parseInt(tx.timestampMs) : 0;
            return txTimestamp >= startTime && txTimestamp <= endTime;
          })
          .map((tx: any) => tx.digest || tx.hash || 'unknown');
        
        console.log(`时间范围内找到 ${filteredHashes.length} 个交易哈希`);
      } else {
        // 不指定时间范围，返回所有交易哈希
        filteredHashes = allTransactions.map((tx: any) => tx.digest || tx.hash || 'unknown');
        console.log(`返回所有 ${filteredHashes.length} 个交易哈希`);
      }
      
      return filteredHashes;
      
    } catch (error) {
      console.error('获取交易哈希失败:', error);
      if (error instanceof Error) {
        throw new Error(`获取交易哈希失败: ${error.message}`);
      }
      throw new Error('无法获取交易哈希');
    }
  }

  /**
   * 查询特定Move函数的调用者
   */
  async getMoveFunctionCallers(
    packageId: string,
    module: string,
    functionName: string,
    limit?: number
  ): Promise<{
    callers: Array<{ address: string; count: number }>;
    totalTransactions: number;
  }> {
    try {
      console.log(`查询Move函数调用者: ${packageId}::${module}::${functionName}`);
      
      // 参数验证
      if (!packageId || !module || !functionName) {
        throw new Error('缺少必要参数：packageId、module、functionName');
      }
      
      // 使用分页查询获取所有数据
      const allTransactions = await this._fetchAllTransactions({
        filter: {
          MoveFunction: {
            package: packageId,
            module: module,
            function: functionName
          }
        },
        options: {
          showInput: true,
          showEffects: true
        }
      }, limit);

      console.log(`获取到 ${allTransactions.length} 条交易记录`);

      // 提取调用者地址并统计
      const callerCounts: { [key: string]: number } = {};
      
      allTransactions.forEach((tx: any) => {
        const sender = tx.transaction?.data?.sender;
        if (sender) {
          callerCounts[sender] = (callerCounts[sender] || 0) + 1;
        }
      });

      // 转换为数组格式并按调用次数排序
      const callers = Object.entries(callerCounts)
        .map(([address, count]) => ({ address, count }))
        .sort((a, b) => b.count - a.count);

      console.log(`找到 ${callers.length} 个唯一调用者，总共 ${allTransactions.length} 笔交易`);

      return {
        callers,
        totalTransactions: allTransactions.length
      };
      
    } catch (error) {
      console.error('查询Move函数调用者失败:', error);
      if (error instanceof Error) {
        throw new Error(`查询Move函数调用者失败: ${error.message}`);
      }
      throw new Error('无法查询Move函数调用者');
    }
  }

  /**
   * 分页查询所有交易数据
   * @param queryParams 查询参数
   * @param limit 限制数量，不传则获取所有
   * @returns 所有交易数据
   */
  private async _fetchAllTransactions(queryParams: any, limit?: number): Promise<any[]> {
    const allTransactions: any[] = [];
    let cursor: string | null = null;
    const pageSize = 50; // Sui API单次查询最大限制
    let hasNextPage = true;
    let pageCount = 0;

    console.log('开始分页查询，每页50条记录');

    while (hasNextPage) {
      pageCount++;
      console.log(`正在查询第 ${pageCount} 页...`);

      // 构建请求体
      const requestBody = {
        jsonrpc: '2.0',
        id: 1,
        method: 'suix_queryTransactionBlocks',
        params: [
          queryParams,
          cursor,  // 使用cursor进行分页
          pageSize, // 每页50条
          true   // descending_order
        ]
      };

      console.log(`发送第 ${pageCount} 页请求，cursor: ${cursor || 'null'}`);

      const response = await fetch(this.suiApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json() as any;
      
      // 检查是否有错误
      if (data.error) {
        console.error('API 返回错误:', data.error);
        throw new Error(`API Error: ${data.error.message || 'Unknown error'} (Code: ${data.error.code || 'N/A'})`);
      }

      const transactions = data.result?.data || [];
      const nextCursor = data.result?.nextCursor;

      console.log(`第 ${pageCount} 页获取到 ${transactions.length} 条记录`);

      // 添加当前页的数据
      allTransactions.push(...transactions);

      // 检查是否还有下一页
      hasNextPage = nextCursor && nextCursor !== cursor;
      cursor = nextCursor;

      // 如果指定了limit，检查是否已达到限制
      if (limit && allTransactions.length >= limit) {
        console.log(`已达到指定限制 ${limit} 条，停止查询`);
        break;
      }

      // 如果当前页返回的数据少于pageSize，说明已经是最后一页
      if (transactions.length < pageSize) {
        console.log('当前页数据少于50条，已到达最后一页');
        hasNextPage = false;
      }

      // 添加延迟避免请求过于频繁
      if (hasNextPage) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`分页查询完成，总共获取 ${allTransactions.length} 条记录，查询了 ${pageCount} 页`);

    // 如果指定了limit，截取指定数量
    if (limit && allTransactions.length > limit) {
      return allTransactions.slice(0, limit);
    }

    return allTransactions;
  }
}
