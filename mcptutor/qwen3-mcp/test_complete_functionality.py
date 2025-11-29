import asyncio
import json
from main import MultiServerMCPClient

async def test_complete_functionality():
    """测试完整的应用程序功能"""
    print("🧪 测试完整的应用程序功能...")
    
    # 加载配置
    with open("servers_config.json", "r") as f:
        servers_config = json.load(f)
    
    # 创建客户端
    client = MultiServerMCPClient()
    
    try:
        # 连接服务器
        await client.connect_to_servers(servers_config)
        print("✅ 服务器连接成功!")
        
        # 测试查询处理
        test_queries = [
            "请帮我写入内容：这是一个测试文档",
            "请查询北京的天气"
        ]
        
        for i, query in enumerate(test_queries, 1):
            print(f"\n🔍 测试查询 {i}: {query}")
            try:
                result = await client.process_query(query)
                print(f"📝 响应: {result}")
            except Exception as e:
                print(f"❌ 查询失败: {e}")
        
        print("\n✅ 完整功能测试完成!")
        return True
        
    except Exception as e:
        print(f"❌ 测试失败: {e}")
        return False
    finally:
        await client.cleanup()

if __name__ == "__main__":
    asyncio.run(test_complete_functionality())