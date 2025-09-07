/**
 * 调用统计数据模型
 * 用于存储某地址调用某包某方法的统计信息
 */

/**
 * MongoDB文档接口定义
 */
export interface ICallStatistics {
  _id?: string;
  /** 调用者地址 */
  address: string;
  /** 包ID */
  packageId: string;
  /** 模块名 */
  module: string;
  /** 函数名 */
  function: string;
  /** 调用次数 */
  count: number;
  /** 创建时间 */
  createdAt: Date;
  /** 最后更新时间 */
  updatedAt: Date;
  /** 最后调用时间 */
  lastCalledAt: Date;
}

/**
 * 创建调用统计记录的输入参数
 */
export interface CreateCallStatisticsInput {
  address: string;
  packageId: string;
  module: string;
  function: string;
}

/**
 * 更新调用统计记录的输入参数
 */
export interface UpdateCallStatisticsInput {
  address: string;
  packageId: string;
  module: string;
  function: string;
  incrementCount?: number; // 增加的次数，默认为1
}

/**
 * 查询调用统计的过滤器
 */
export interface CallStatisticsFilter {
  address?: string;
  packageId?: string;
  module?: string;
  function?: string;
  minCount?: number;
  maxCount?: number;
  startTime?: Date;
  endTime?: Date;
}

/**
 * 查询结果分页参数
 */
export interface CallStatisticsPagination {
  page?: number;
  limit?: number;
  sortBy?: keyof ICallStatistics;
  sortOrder?: 'asc' | 'desc';
}

/**
 * 查询结果包装
 */
export interface CallStatisticsResult {
  data: ICallStatistics[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * 统计汇总信息
 */
export interface CallStatisticsSummary {
  totalRecords: number;
  totalCalls: number;
  uniqueAddresses: number;
  uniquePackages: number;
  uniqueFunctions: number;
  topCallers: Array<{ address: string; totalCalls: number }>;
  topFunctions: Array<{ 
    packageId: string; 
    module: string; 
    function: string; 
    totalCalls: number; 
  }>;
}