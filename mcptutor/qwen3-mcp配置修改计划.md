# Qwen3-MCP 配置修改计划

## 目标
将 qwen3-mcp 项目配置为使用 API 密钥调用 qwen3-max 模型

## 需要修改的文件

### 1. .env 文件
**当前内容:**
```
BASE_URL=http://localhost:11434/v1/
MODEL=qwen3:30b-a3b-fp16
LLM_API_KEY=ollama
```

**需要修改为:**
```
BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
MODEL=qwen3-max
LLM_API_KEY=sk-a65d649b4bee46458e0ed1d5293093b6
```

### 2. severs_config.json 文件
**当前内容:**
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "D:\mcptutor\qwen3-mcp"
      ]
    }
  }
}
```

**分析:** 这个文件配置的是 MCP 服务器，主要是文件系统访问功能，与模型 API 调用无关，因此不需要修改。

## 修改步骤
1. 修改 .env 文件中的 BASE_URL 为通义千问 API 地址
2. 修改 .env 文件中的 MODEL 为 qwen3-max
3. 修改 .env 文件中的 LLM_API_KEY 为提供的密钥
4. 验证 severs_config.json 文件（确认不需要修改）
5. 验证所有配置文件的正确性

## 注意事项
- 通义千问 API 的正确端点是 https://dashscope.aliyuncs.com/compatible-mode/v1
- 确保提供的 API 密钥有效且有足够的配额
- 修改后需要重启相关服务才能生效