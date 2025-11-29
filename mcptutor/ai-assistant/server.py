import openai
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import os
import json

app = Flask(__name__)
CORS(app)  # 启用跨域请求

# API配置
API_KEY = "sk-a65d649b4bee46458e0ed1d5293093b6"
BASE_URL = "https://dashscope.aliyuncs.com/compatible-mode/v1"
MODEL = "qwen3-max"

# 设置OpenAI API
openai.api_key = API_KEY
openai.api_base = BASE_URL

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({'error': '消息不能为空'}), 400
        
        # 构建消息格式
        messages = [
            {"role": "system", "content": "你是一个AI实验助手，专门帮助用户解决实验过程中的问题。请用简洁、专业的语言回答问题。对于数学公式，请使用LaTeX格式表示，例如：$E=mc^2$表示行内公式，$$\\int_{-\\infty}^{\\infty} e^{-x^2} dx$$表示块级公式。对于代码，请使用Markdown代码块格式。对于文本格式，请使用Markdown格式，如标题、列表、加粗等。"},
            {"role": "user", "content": user_message}
        ]
        
        # 调用qwen3-max API
        response = openai.ChatCompletion.create(
            model=MODEL,
            messages=messages,
            temperature=0.7,
            max_tokens=2000
        )
        
        # 提取回复内容
        ai_response = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'response': ai_response
        })
        
    except Exception as e:
        print(f"API调用错误: {e}")
        return jsonify({
            'success': False,
            'error': f'服务器错误: {str(e)}'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    print("启动AI实验助手服务器...")
    print("前端地址: http://localhost:5000")
    print("API地址: http://localhost:5000/api")
    app.run(host='0.0.0.0', port=5000, debug=True)