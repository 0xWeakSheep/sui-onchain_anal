/**
 * MongoDB Schema 定义
 * 目前暂时使用接口定义，未来集成MongoDB时可以使用Mongoose或其他ODM
 */

import { ICallStatistics } from '../models/call-statistics.model';

/**
 * MongoDB集合名称
 */
export const CALL_STATISTICS_COLLECTION = 'call_statistics';

/**
 * MongoDB索引定义
 * 这些索引将提高查询性能
 */
export const CALL_STATISTICS_INDEXES = [
  // 复合索引 - 用于快速查找特定地址调用特定函数的记录
  {
    fields: { address: 1, packageId: 1, module: 1, function: 1 },
    options: { unique: true, name: 'unique_call_record' }
  },
  // 地址索引 - 用于查询某个地址的所有调用统计
  {
    fields: { address: 1 },
    options: { name: 'address_index' }
  },
  // 包ID索引 - 用于查询某个包的所有调用统计
  {
    fields: { packageId: 1 },
    options: { name: 'package_index' }
  },
  // 函数索引 - 用于查询某个函数的所有调用统计
  {
    fields: { packageId: 1, module: 1, function: 1 },
    options: { name: 'function_index' }
  },
  // 调用次数索引 - 用于排序和范围查询
  {
    fields: { count: -1 },
    options: { name: 'count_desc_index' }
  },
  // 时间索引 - 用于时间范围查询
  {
    fields: { createdAt: 1 },
    options: { name: 'created_at_index' }
  },
  {
    fields: { updatedAt: 1 },
    options: { name: 'updated_at_index' }
  },
  {
    fields: { lastCalledAt: -1 },
    options: { name: 'last_called_desc_index' }
  }
];

/**
 * 文档验证规则 (MongoDB Schema Validation)
 */
export const CALL_STATISTICS_VALIDATION = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['address', 'packageId', 'module', 'function', 'count', 'createdAt', 'updatedAt', 'lastCalledAt'],
    properties: {
      address: {
        bsonType: 'string',
        minLength: 1,
        maxLength: 200,
        description: '调用者地址，必须是非空字符串'
      },
      packageId: {
        bsonType: 'string',
        minLength: 1,
        maxLength: 200,
        description: '包ID，必须是非空字符串'
      },
      module: {
        bsonType: 'string',
        minLength: 1,
        maxLength: 100,
        description: '模块名，必须是非空字符串'
      },
      function: {
        bsonType: 'string',
        minLength: 1,
        maxLength: 100,
        description: '函数名，必须是非空字符串'
      },
      count: {
        bsonType: 'int',
        minimum: 1,
        description: '调用次数，必须是大于0的整数'
      },
      createdAt: {
        bsonType: 'date',
        description: '创建时间'
      },
      updatedAt: {
        bsonType: 'date',
        description: '更新时间'
      },
      lastCalledAt: {
        bsonType: 'date',
        description: '最后调用时间'
      }
    }
  }
};

/**
 * 示例数据结构（用于测试和开发）
 */
export const SAMPLE_CALL_STATISTICS: ICallStatistics[] = [
  {
    _id: '507f1f77bcf86cd799439011',
    address: '0x1234567890abcdef1234567890abcdef12345678',
    packageId: '0xb29d83c26cdd2a64959263abbcfc4a6937f0c9fccaf98580ca56faded65be244',
    module: 'pool',
    function: 'borrow_flashloan_base',
    count: 15,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z'),
    lastCalledAt: new Date('2024-01-15T10:30:00Z')
  },
  {
    _id: '507f1f77bcf86cd799439012',
    address: '0xabcdef1234567890abcdef1234567890abcdef12',
    packageId: '0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b',
    module: 'cetus',
    function: 'swap',
    count: 42,
    createdAt: new Date('2024-01-02T12:00:00Z'),
    updatedAt: new Date('2024-01-16T14:20:00Z'),
    lastCalledAt: new Date('2024-01-16T14:20:00Z')
  }
];

/**
 * MongoDB聚合管道示例
 */
export const AGGREGATION_PIPELINES = {
  // 按地址汇总统计
  byAddress: [
    {
      $group: {
        _id: '$address',
        totalCalls: { $sum: '$count' },
        uniqueFunctions: { $sum: 1 },
        lastActivity: { $max: '$lastCalledAt' }
      }
    },
    { $sort: { totalCalls: -1 } }
  ],
  
  // 按包汇总统计
  byPackage: [
    {
      $group: {
        _id: '$packageId',
        totalCalls: { $sum: '$count' },
        uniqueCallers: { $addToSet: '$address' },
        uniqueFunctions: { $sum: 1 }
      }
    },
    {
      $project: {
        packageId: '$_id',
        totalCalls: 1,
        uniqueCallersCount: { $size: '$uniqueCallers' },
        uniqueFunctions: 1
      }
    },
    { $sort: { totalCalls: -1 } }
  ],
  
  // 热门函数排行
  topFunctions: [
    {
      $group: {
        _id: {
          packageId: '$packageId',
          module: '$module',
          function: '$function'
        },
        totalCalls: { $sum: '$count' },
        uniqueCallers: { $addToSet: '$address' }
      }
    },
    {
      $project: {
        packageId: '$_id.packageId',
        module: '$_id.module',
        function: '$_id.function',
        totalCalls: 1,
        uniqueCallersCount: { $size: '$uniqueCallers' }
      }
    },
    { $sort: { totalCalls: -1 } },
    { $limit: 10 }
  ]
};