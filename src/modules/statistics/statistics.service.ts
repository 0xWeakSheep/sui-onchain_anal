import 'reflect-metadata';
import { Injectable } from '../../shared/decorators/injectable';
import { SERVICE_IDENTIFIERS } from '../../shared/types/service-identifiers';
import {
  ICallStatistics,
  CreateCallStatisticsInput,
  UpdateCallStatisticsInput,
  CallStatisticsFilter,
  CallStatisticsPagination,
  CallStatisticsResult,
  CallStatisticsSummary
} from './models/call-statistics.model';

/**
 * 统计服务 - 处理调用统计相关的业务逻辑
 * 目前使用内存存储模拟，未来可轻松替换为MongoDB实现
 */
@Injectable(SERVICE_IDENTIFIERS.STATISTICS_SERVICE)
export class StatisticsService {
  // 内存存储，模拟MongoDB集合
  private callStatistics: Map<string, ICallStatistics> = new Map();
  private nextId = 1;

  /**
   * 记录或更新调用统计
   * 如果记录存在，调用次数+1；如果不存在，创建新记录
   */
  async recordCallStatistics(input: UpdateCallStatisticsInput): Promise<ICallStatistics> {
    try {
      console.log('记录调用统计:', input);
      
      // 生成唯一键 (address + packageId + module + function)
      const key = this.generateKey(input.address, input.packageId, input.module, input.function);
      
      const now = new Date();
      const incrementCount = input.incrementCount || 1;
      
      // 检查是否已存在记录
      const existingRecord = this.callStatistics.get(key);
      
      if (existingRecord) {
        // 更新existing记录
        existingRecord.count += incrementCount;
        existingRecord.updatedAt = now;
        existingRecord.lastCalledAt = now;
        
        console.log(`更新调用统计: ${key}, 新调用次数: ${existingRecord.count}`);
        return { ...existingRecord };
      } else {
        // 创建新记录
        const newRecord: ICallStatistics = {
          _id: this.nextId.toString(),
          address: input.address,
          packageId: input.packageId,
          module: input.module,
          function: input.function,
          count: incrementCount,
          createdAt: now,
          updatedAt: now,
          lastCalledAt: now
        };
        
        this.callStatistics.set(key, newRecord);
        this.nextId++;
        
        console.log(`创建新调用统计: ${key}, 初始调用次数: ${incrementCount}`);
        return { ...newRecord };
      }
      
    } catch (error) {
      console.error('记录调用统计失败:', error);
      throw new Error(`记录调用统计失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 查询调用统计
   */
  async getCallStatistics(
    filter: CallStatisticsFilter = {},
    pagination: CallStatisticsPagination = {}
  ): Promise<CallStatisticsResult> {
    try {
      console.log('查询调用统计:', { filter, pagination });
      
      // 获取所有记录并转为数组
      let allRecords = Array.from(this.callStatistics.values());
      
      // 应用过滤器
      allRecords = this.applyFilters(allRecords, filter);
      
      // 应用排序
      allRecords = this.applySorting(allRecords, pagination);
      
      // 计算分页
      const page = pagination.page || 1;
      const limit = pagination.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      
      const paginatedData = allRecords.slice(startIndex, endIndex);
      const total = allRecords.length;
      const totalPages = Math.ceil(total / limit);
      
      console.log(`查询完成: 总记录${total}条, 返回第${page}页, ${paginatedData.length}条记录`);
      
      return {
        data: paginatedData.map(record => ({ ...record })),
        total,
        page,
        limit,
        totalPages
      };
      
    } catch (error) {
      console.error('查询调用统计失败:', error);
      throw new Error(`查询调用统计失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 获取统计汇总信息
   */
  async getStatisticsSummary(): Promise<CallStatisticsSummary> {
    try {
      console.log('获取统计汇总信息');
      
      const allRecords = Array.from(this.callStatistics.values());
      
      if (allRecords.length === 0) {
        return {
          totalRecords: 0,
          totalCalls: 0,
          uniqueAddresses: 0,
          uniquePackages: 0,
          uniqueFunctions: 0,
          topCallers: [],
          topFunctions: []
        };
      }
      
      // 基础统计
      const totalRecords = allRecords.length;
      const totalCalls = allRecords.reduce((sum, record) => sum + record.count, 0);
      const uniqueAddresses = new Set(allRecords.map(r => r.address)).size;
      const uniquePackages = new Set(allRecords.map(r => r.packageId)).size;
      const uniqueFunctions = new Set(allRecords.map(r => `${r.packageId}::${r.module}::${r.function}`)).size;
      
      // 按地址汇总 - Top调用者
      const addressCalls = new Map<string, number>();
      allRecords.forEach(record => {
        const current = addressCalls.get(record.address) || 0;
        addressCalls.set(record.address, current + record.count);
      });
      
      const topCallers = Array.from(addressCalls.entries())
        .map(([address, totalCalls]) => ({ address, totalCalls }))
        .sort((a, b) => b.totalCalls - a.totalCalls)
        .slice(0, 10);
      
      // 按函数汇总 - Top函数
      const functionCalls = new Map<string, { packageId: string; module: string; function: string; totalCalls: number }>();
      allRecords.forEach(record => {
        const key = `${record.packageId}::${record.module}::${record.function}`;
        const current = functionCalls.get(key);
        if (current) {
          current.totalCalls += record.count;
        } else {
          functionCalls.set(key, {
            packageId: record.packageId,
            module: record.module,
            function: record.function,
            totalCalls: record.count
          });
        }
      });
      
      const topFunctions = Array.from(functionCalls.values())
        .sort((a, b) => b.totalCalls - a.totalCalls)
        .slice(0, 10);
      
      console.log(`汇总完成: ${totalRecords}条记录, ${totalCalls}次调用`);
      
      return {
        totalRecords,
        totalCalls,
        uniqueAddresses,
        uniquePackages,
        uniqueFunctions,
        topCallers,
        topFunctions
      };
      
    } catch (error) {
      console.error('获取统计汇总信息失败:', error);
      throw new Error(`获取统计汇总信息失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 获取特定地址的统计信息
   */
  async getAddressStatistics(address: string): Promise<ICallStatistics[]> {
    try {
      console.log('获取地址统计信息:', address);
      
      if (!address) {
        throw new Error('地址参数不能为空');
      }
      
      const result = Array.from(this.callStatistics.values())
        .filter(record => record.address === address)
        .sort((a, b) => b.count - a.count);
      
      console.log(`找到地址 ${address} 的 ${result.length} 条统计记录`);
      
      return result.map(record => ({ ...record }));
      
    } catch (error) {
      console.error('获取地址统计信息失败:', error);
      throw new Error(`获取地址统计信息失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 获取特定函数的统计信息
   */
  async getFunctionStatistics(packageId: string, module: string, functionName: string): Promise<ICallStatistics[]> {
    try {
      console.log('获取函数统计信息:', { packageId, module, functionName });
      
      if (!packageId || !module || !functionName) {
        throw new Error('packageId、module、functionName参数都不能为空');
      }
      
      const result = Array.from(this.callStatistics.values())
        .filter(record => 
          record.packageId === packageId && 
          record.module === module && 
          record.function === functionName
        )
        .sort((a, b) => b.count - a.count);
      
      console.log(`找到函数 ${packageId}::${module}::${functionName} 的 ${result.length} 条统计记录`);
      
      return result.map(record => ({ ...record }));
      
    } catch (error) {
      console.error('获取函数统计信息失败:', error);
      throw new Error(`获取函数统计信息失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 清空统计数据（用于测试）
   */
  async clearStatistics(): Promise<void> {
    this.callStatistics.clear();
    this.nextId = 1;
    console.log('统计数据已清空');
  }

  /**
   * 生成记录的唯一键
   */
  private generateKey(address: string, packageId: string, module: string, functionName: string): string {
    return `${address}::${packageId}::${module}::${functionName}`;
  }

  /**
   * 应用过滤器
   */
  private applyFilters(records: ICallStatistics[], filter: CallStatisticsFilter): ICallStatistics[] {
    let filtered = records;

    if (filter.address) {
      filtered = filtered.filter(record => record.address === filter.address);
    }

    if (filter.packageId) {
      filtered = filtered.filter(record => record.packageId === filter.packageId);
    }

    if (filter.module) {
      filtered = filtered.filter(record => record.module === filter.module);
    }

    if (filter.function) {
      filtered = filtered.filter(record => record.function === filter.function);
    }

    if (filter.minCount !== undefined) {
      filtered = filtered.filter(record => record.count >= filter.minCount!);
    }

    if (filter.maxCount !== undefined) {
      filtered = filtered.filter(record => record.count <= filter.maxCount!);
    }

    if (filter.startTime) {
      filtered = filtered.filter(record => record.createdAt >= filter.startTime!);
    }

    if (filter.endTime) {
      filtered = filtered.filter(record => record.createdAt <= filter.endTime!);
    }

    return filtered;
  }

  /**
   * 应用排序
   */
  private applySorting(records: ICallStatistics[], pagination: CallStatisticsPagination): ICallStatistics[] {
    if (!pagination.sortBy) {
      // 默认按调用次数降序排列
      return records.sort((a, b) => b.count - a.count);
    }

    const sortBy = pagination.sortBy;
    const sortOrder = pagination.sortOrder || 'desc';

    return records.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      // 处理undefined值
      if (aValue === undefined && bValue === undefined) {
        return 0;
      }
      if (aValue === undefined) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      if (bValue === undefined) {
        return sortOrder === 'asc' ? -1 : 1;
      }

      if (aValue < bValue) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
}