#!/usr/bin/env python3
"""
AI实验辅助工具启动脚本
"""

import os
import sys
import subprocess

def check_requirements():
    """检查并安装依赖"""
    try:
        import flask
        import flask_cors
        import openai
        print("✅ 所有依赖已安装")
        return True
    except ImportError as e:
        print(f"❌ 缺少依赖: {e}")
        print("🔄 正在安装依赖...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
            print("✅ 依赖安装完成")
            return True
        except subprocess.CalledProcessError:
            print("❌ 依赖安装失败，请手动运行: pip install -r requirements.txt")
            return False

def main():
    """主函数"""
    print("🚀 启动AI实验辅助工具...")
    
    # 检查依赖
    if not check_requirements():
        return
    
    # 启动服务器
    try:
        from server import app
        print("\n📝 服务器信息:")
        print("   - 前端地址: http://localhost:5000")
        print("   - API地址: http://localhost:5000/api")
        print("   - 按Ctrl+C停止服务器")
        print("\n🤖 AI模型: qwen3-max")
        print("🔗 API地址: https://dashscope.aliyuncs.com/compatible-mode/v1")
        print("\n" + "="*50)
        
        app.run(host='0.0.0.0', port=5000, debug=True)
    except Exception as e:
        print(f"❌ 启动失败: {e}")

if __name__ == "__main__":
    main()