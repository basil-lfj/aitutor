import asyncio
import json
from mcp.client.stdio import stdio_client
from mcp import ClientSession, StdioServerParameters

async def test_weather_server():
    """测试 weather_server 功能"""
    print("🧪 测试 Weather Server...")
    
    # 配置服务器参数
    server_params = StdioServerParameters(
        command="uv",
        args=["run", "python", "weather_server.py"]
    )
    
    try:
        async with stdio_client(server_params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                
                # 列出可用工具
                tools = await session.list_tools()
                print("✅ 可用工具:")
                for tool in tools:
                    print(f"  - {tool}")
                
                # 测试 query_weather 工具
                result = await session.call_tool("query_weather", {"city": "Beijing"})
                print(f"✅ 工具调用结果: {result.content}")
                
    except Exception as e:
        print(f"❌ 测试失败: {e}")

if __name__ == "__main__":
    asyncio.run(test_weather_server())