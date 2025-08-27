// Sui交易相关的类型定义
export interface SuiTransaction {
  digest: string;
  transaction: {
    data: {
      transaction: {
        kind: string;
        sender: string;
        gasData: {
          owner: string;
          price: string;
          budget: string;
        };
      };
    };
  };
  timestampMs?: string;
  effects?: {
    status: {
      status: string;
    };
  };
  events?: any[];
  objectChanges?: any[];
  balanceChanges?: any[];
}

// 分析结果类型
export interface AddressAnalysis {
  address: string;
  analysisPeriod: {
    startTime: string;
    endTime: string;
  };
  totalTransactions: number;
  analysis: {
    transactionTypes: Record<string, number>;
    interactedContracts: Record<string, number>;
    tokenTransfers: {
      total: number;
      incoming: number;
      outgoing: number;
    };
    timeDistribution: {
      hourly: Record<number, number>;
      daily: Record<string, number>;
    };
    transactionAmounts: {
      total: number;
      average: number;
      max: number;
      min: number;
    };
  };
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 查询参数类型
export interface AddressQueryParams {
  address: string;
  startTime?: string;
  endTime?: string;
  limit?: string;
}
