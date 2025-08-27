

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
    
    if (startTime && endTime && startTime >= endTime) {
      throw new Error('开始时间必须早于结束时间');
    }
    
    if (limit < 1 || limit > 1000) {
      throw new Error('limit 参数必须在 1-1000 之间');
    }
    
    // 使用 Sui 官方 API 获取交易历史
    // 根据 Sui 官方文档，参数应该是分开的
    const response = await fetch('https://fullnode.mainnet.sui.io:443', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'suix_queryTransactionBlocks',
        params: [
          {
            filter: {
              FromAddress: address
          },
          options: {
            showInput: false,
            showEffects: false,
            showEvents: false,
            showObjectChanges: false,
            showBalanceChanges: false
          },
          limit: limit,
          cursor: null,
          order: 'descending'
        }]
      })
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

