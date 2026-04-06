# Hey Amp - Kimi K2.5 API 配置指南

## 🚀 快速开始

### 1. 获取 Kimi API Key

1. 访问 [Moonshot AI 平台](https://platform.moonshot.ai/)
2. 注册/登录账号
3. 进入控制台 → API Keys
4. 创建新的 API Key
5. 复制保存（注意：Key 只显示一次）

### 2. 配置环境变量

**macOS/Linux:**
```bash
export KIMI_API_KEY="your-api-key-here"
```

**Windows (PowerShell):**
```powershell
$env:KIMI_API_KEY="your-api-key-here"
```

**永久配置（推荐）:**

创建 `.env` 文件在项目根目录：
```
KIMI_API_KEY=your-api-key-here
```

### 3. 启动服务器

```bash
cd hey-amp-app

# 设置 API Key 并启动
export KIMI_API_KEY="your-api-key"
node kimi-api-server.js
```

### 4. 验证连接

```bash
curl http://localhost:3458/api/health
```

预期响应：
```json
{
  "status": "ok",
  "service": "Hey Amp + Kimi K2.5",
  "kimi": {
    "status": "ok",
    "model": "kimi-k2.5"
  }
}
```

## 📡 API 使用示例

### 生成文案
```bash
curl -X POST http://localhost:3458/api/agents/copywriter \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "AI个人助理",
    "platform": "xiaohongshu",
    "style": "casual"
  }'
```

### 市场研究
```bash
curl -X POST http://localhost:3458/api/agents/researcher \
  -H "Content-Type: application/json" \
  -d '{
    "query": "竞争对手分析",
    "type": "market"
  }'
```

### 通用对话
```bash
curl -X POST http://localhost:3458/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "帮我分析一下当前的市场趋势"
  }'
```

## 💰 费用说明

Kimi API 按 token 计费：
- Input: ¥0.012 / 1K tokens
- Output: ¥0.012 / 1K tokens

一般对话约消耗 500-2000 tokens，单次成本约 ¥0.006-0.024

## 🔧 故障排除

### 问题：API Key 未配置
```
Error: KIMI_API_KEY not configured
```
**解决：** 确保环境变量已正确设置

### 问题：API 调用失败
```
Error: Connection refused
```
**解决：** 检查网络连接，确认 API Key 有效

### 问题：Token 不足
```
Error: Insufficient quota
```
**解决：** 检查账户余额，充值或降低调用频率

## 📚 相关链接

- [Kimi API 文档](https://platform.moonshot.ai/docs)
- [Kimi K2.5 模型介绍](https://platform.moonshot.ai/docs/guide/kimi-k2-5-quickstart)
- [API 定价](https://platform.moonshot.ai/docs/pricing)

## 🎯 下一步

配置好 API Key 后，Hey Amp 将能够：
- ✅ 生成高质量的文案内容
- ✅ 进行深度的市场研究
- ✅ 提供专业的数据分析
- ✅ 给出个性化的建议和回复

所有回复都由 Kimi K2.5 大模型生成，质量远超模板回复！
