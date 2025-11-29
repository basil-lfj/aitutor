import asyncio
import json
import os
from dotenv import load_dotenv
from openai import OpenAI

# 从 main.py 复制的 LLMClient 类
class LLMClient:
    """使用 OpenAI SDK 与大模型交互"""

    def __init__(self, api_key: str, base_url: str, model: str) -> None:
        self.client = OpenAI(api_key=api_key, base_url=base_url)
        self.model = model

    def get_response(self, messages, tools=None):
        """
        发送消息给大模型 API，支持传入工具参数（function calling 格式）
        """
        payload = {
            "model": self.model,
            "messages": messages,
        }
        
        # 只有在有工具时才添加 tools 参数
        if tools:
            payload["tools"] = tools
            
        try:
            response = self.client.chat.completions.create(**payload)
            return response
        except Exception as e:
            print(f"Error during LLM call: {e}")
            raise

async def test_llm_with_tools():
    """测试 LLM 与工具调用功能"""
    load_dotenv()
    
    api_key = os.getenv("LLM_API_KEY")
    base_url = os.getenv("BASE_URL")
    model = os.getenv("MODEL")
    
    if not api_key:
        print("❌ 未找到 LLM_API_KEY")
        return False
    
    print(f"🔑 测试 API: {base_url}")
    print(f"🤖 模型: {model}")
    
    # 创建 LLM 客户端
    client = LLMClient(api_key, base_url, model)
    
    # 定义一个示例工具
    tools = [{
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "获取指定城市的天气信息",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {
                        "type": "string",
                        "description": "城市名称"
                    }
                },
                "required": ["city"]
            }
        }
    }]
    
    # 测试消息
    messages = [
        {"role": "user", "content": "请帮我查询北京的天气"}
    ]
    
    try:
        print("\n📤 发送请求（包含工具定义）...")
        response = client.get_response(messages, tools=tools)
        
        print("✅ 请求成功!")
        print(f"📝 响应内容: {response.choices[0].message.content}")
        
        # 检查是否有工具调用
        if response.choices[0].finish_reason == "tool_calls":
            print("🔧 模型尝试调用工具:")
            for tool_call in response.choices[0].message.tool_calls:
                print(f"  - 工具名: {tool_call.function.name}")
                print(f"  - 参数: {tool_call.function.arguments}")
        else:
            print("ℹ️ 模型未调用工具，直接回答")
            
        return True
        
    except Exception as e:
        print(f"❌ 测试失败: {e}")
        return False

if __name__ == "__main__":
    asyncio.run(test_llm_with_tools())