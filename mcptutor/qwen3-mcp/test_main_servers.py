import asyncio
import json
from main import MultiServerMCPClient

async def test_servers():
    """测试主应用程序的服务器连接"""
    print("🧪 测试主应用程序的服务器连接...")
    
    # 加载配置
    with open("servers_config.json", "r") as f:
        servers_config = json.load(f)
    
    print(f"📋 服务器配置: {json.dumps(servers_config, indent=2, ensure_ascii=False)}")
    
    # 创建客户端
    client = MultiServerMCPClient()
    
    try:
        # 尝试连接服务器
        await client.connect_to_servers(servers_config)
        print("✅ 所有服务器连接成功!")
        
        # 显示可用工具
        print(f"\n🔧 可用工具数量: {len(client.all_tools)}")
        for tool in client.all_tools:
            print(f"  - {tool['function']['name']}: {tool['function']['description']}")
        
        return True
        
    except Exception as e:
        print(f"❌ 服务器连接失败: {e}")
        return False
    finally:
        await client.cleanup()

if __name__ == "__main__":
    asyncio.run(test_servers())