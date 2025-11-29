import os
import sys
from dotenv import load_dotenv
from openai import OpenAI

def test_api_connection():
    """测试通义千问 API 连接"""
    load_dotenv()
    
    api_key = os.getenv("LLM_API_KEY")
    base_url = os.getenv("BASE_URL")
    model = os.getenv("MODEL")
    
    if not api_key:
        print("❌ 未找到 LLM_API_KEY")
        return False
    
    print(f"🔑 API Key: {api_key[:10]}...")
    print(f"🌐 Base URL: {base_url}")
    print(f"🤖 Model: {model}")
    
    try:
        client = OpenAI(api_key=api_key, base_url=base_url)
        
        # 发送一个简单的测试请求
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": "你好，请回复'测试成功'"}],
        )
        
        print("✅ API 连接成功!")
        print(f"📝 响应: {response.choices[0].message.content}")
        return True
        
    except Exception as e:
        print(f"❌ API 连接失败: {e}")
        return False

if __name__ == "__main__":
    test_api_connection()