#!/bin/bash

# Sui地址分析服务启动脚本
# 自动处理端口冲突和进程管理

# 配置
PORT=8766
PROJECT_NAME="sui-address-analyzer"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "🚀 启动 $PROJECT_NAME 服务..."
echo "📍 项目目录: $PROJECT_DIR"
echo "🔌 服务端口: $PORT"

# 检查端口占用
check_port() {
    if lsof -i :$PORT > /dev/null 2>&1; then
        echo "⚠️  端口 $PORT 已被占用，正在停止占用进程..."
        
        # 获取占用端口的进程信息
        PID=$(lsof -ti :$PORT)
        PROCESS_INFO=$(lsof -i :$PORT | grep LISTEN)
        
        echo "📊 进程信息: $PROCESS_INFO"
        
        # 停止占用端口的进程
        if [ ! -z "$PID" ]; then
            echo "🛑 正在停止进程 PID: $PID"
            kill -TERM $PID 2>/dev/null
            
            # 等待进程停止
            sleep 2
            
            # 如果进程还在运行，强制停止
            if kill -0 $PID 2>/dev/null; then
                echo "⚡ 强制停止进程 PID: $PID"
                kill -KILL $PID 2>/dev/null
                sleep 1
            fi
            
            # 再次检查端口是否释放
            if lsof -i :$PORT > /dev/null 2>&1; then
                echo "❌ 无法释放端口 $PORT，请手动检查"
                exit 1
            else
                echo "✅ 端口 $PORT 已成功释放"
            fi
        fi
    else
        echo "✅ 端口 $PORT 可用"
    fi
}

# 检查依赖
check_dependencies() {
    echo "🔍 检查项目依赖..."
    
    if [ ! -d "$PROJECT_DIR/node_modules" ]; then
        echo "📦 依赖未安装，正在安装..."
        cd "$PROJECT_DIR"
        if command -v yarn &> /dev/null; then
            echo "使用 yarn 安装依赖..."
            yarn install
        else
            echo "使用 npm 安装依赖..."
            npm install
        fi
    else
        echo "✅ 依赖已安装"
    fi
}

# 启动服务
start_service() {
    echo "🚀 启动服务..."
    cd "$PROJECT_DIR"
    
    # 检查是否有yarn
    if command -v yarn &> /dev/null; then
        echo "使用 yarn 启动服务..."
        yarn dev
    else
        echo "使用 npm 启动服务..."
        npm run dev
    fi
}

# 等待服务启动
wait_for_service() {
    echo "⏳ 等待服务启动..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s --noproxy localhost "http://localhost:$PORT/health" > /dev/null 2>&1; then
            echo "✅ 服务启动成功！"
            echo "📍 服务地址: http://localhost:$PORT"
            echo "📊 健康检查: http://localhost:$PORT/health"
            echo "🔍 地址分析: http://localhost:$PORT/api/address/analyze"
            echo "🌐 服务信息: http://localhost:$PORT/"
            return 0
        fi
        
        echo "⏳ 等待中... ($attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo "❌ 服务启动超时，请检查日志"
    return 1
}

# 主函数
main() {
    echo "=========================================="
    echo "    $PROJECT_NAME 智能启动脚本"
    echo "=========================================="
    echo ""
    
    # 检查端口占用
    check_port
    
    # 检查依赖
    check_dependencies
    
    # 启动服务
    start_service &
    
    # 等待服务启动
    wait_for_service
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "🎉 服务启动完成！"
        echo "💡 提示: 使用 Ctrl+C 停止服务"
        echo ""
        
        # 等待用户中断
        wait
    else
        echo "❌ 服务启动失败"
        exit 1
    fi
}

# 错误处理
trap 'echo ""; echo "🛑 服务已停止"; exit 0' INT TERM

# 运行主函数
main
