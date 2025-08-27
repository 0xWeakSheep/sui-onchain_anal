

// 获取地址在指定时间范围内的交易哈希
export async function getAddressTransactionHashes(
  address: string,
  startTime?: number,
  endTime?: number,
  limit: number = 100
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
    
    
    
    
    // 使用 Sui 官方 API 获取交易历史
    // 尝试使用官方文档中的另一个示例格式
    const requestBody = {
      jsonrpc: '2.0',
      id: 1,
      method: 'suix_queryTransactionBlocks',
      params: [
        {
          filter: {
            ToAddress: address
          }
        },
        null,  // cursor
        Number(limit), // limit
        true   // descending_order
      ]
    };

    console.log('发送请求体:', JSON.stringify(requestBody, null, 2));
    console.log('请求体长度:', JSON.stringify(requestBody).length);
    console.log('第93列字符:', JSON.stringify(requestBody).charAt(92));

    const response = await fetch('https://fullnode.mainnet.sui.io:443', {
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

    let transactions = data.result?.data || [];
    console.log(`获取到 ${transactions.length} 条交易记录`);

    // 如果指定了时间范围，则过滤；否则返回所有
    let filteredHashes: string[];
    
    if (startTime && endTime) {
      // 过滤时间范围并提取交易哈希
      filteredHashes = transactions
        .filter((tx: any) => {
          const txTimestamp = tx.timestampMs ? parseInt(tx.timestampMs) : 0;
          return txTimestamp >= startTime && txTimestamp <= endTime;
        })
        .map((tx: any) => tx.digest || tx.hash || 'unknown');
      
      console.log(`时间范围内找到 ${filteredHashes.length} 个交易哈希`);
    } else {
      // 不指定时间范围，返回所有交易哈希
      filteredHashes = transactions.map((tx: any) => tx.digest || tx.hash || 'unknown');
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

// 查询特定Move函数的调用者
export async function getMoveFunctionCallers(
  packageId: string,
  module: string,
  functionName: string,
  limit: number = 50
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
    
    // 构建查询请求体，参考bash脚本中的格式
    const requestBody = {
      jsonrpc: '2.0',
      id: 1,
      method: 'suix_queryTransactionBlocks',
      params: [
        {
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
        },
        null,  // cursor
        limit, // limit
        true   // descending_order
      ]
    };

    console.log('发送Move函数查询请求:', JSON.stringify(requestBody, null, 2));

    const response = await fetch('https://fullnode.mainnet.sui.io:443', {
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
    console.log(`获取到 ${transactions.length} 条交易记录`);

    // 提取调用者地址并统计
    const callerCounts: { [key: string]: number } = {};
    
    transactions.forEach((tx: any) => {
      const sender = tx.transaction?.data?.sender;
      if (sender) {
        callerCounts[sender] = (callerCounts[sender] || 0) + 1;
      }
    });

    // 转换为数组格式并按调用次数排序
    const callers = Object.entries(callerCounts)
      .map(([address, count]) => ({ address, count }))
      .sort((a, b) => b.count - a.count);

    console.log(`找到 ${callers.length} 个唯一调用者，总共 ${transactions.length} 笔交易`);

    return {
      callers,
      totalTransactions: transactions.length
    };
    
  } catch (error) {
    console.error('查询Move函数调用者失败:', error);
    if (error instanceof Error) {
      throw new Error(`查询Move函数调用者失败: ${error.message}`);
    }
    throw new Error('无法查询Move函数调用者');
  }
}

