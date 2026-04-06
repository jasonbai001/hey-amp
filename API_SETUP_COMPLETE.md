# Hey Amp - AI API 配置指南

## 🔑 API Key 状态

**当前 Key**: `sk-xshUYAPEjqvKBJT46czCPuE6uSYOdXyhy6BguQj3RZNnY3Gv`

**状态**: ❌ 无效 (Invalid Authentication)

**当前模式**: 🔄 混合模式 (Hybrid Mode)
- ✅ 自动尝试真实 AI API
- ✅ 失败时回退到本地模拟
- ✅ 用户体验无缝切换

---

## 🚀 支持的 AI 服务

### 1. Kimi (Moonshot) - 推荐 🇨🇳
**特点**: 中文优化，国内访问快

**获取 API Key**:
1. 访问 https://platform.moonshot.ai/
2. 注册/登录账号
3. 进入「控制台」→「API Key 管理」
4. 点击「创建 API Key」
5. 复制 Key (格式: `sk-xxxxxxxx`)

**配置**:
```bash
export KIMI_API_KEY="your-kimi-api-key"
```

**定价**: ¥0.012 / 1K tokens

---

### 2. OpenAI - 国际版 🌐
**特点**: 最成熟的 API，功能最全

**获取 API Key**:
1. 访问 https://platform.openai.com/
2. 注册/登录账号
3. 进入「API keys」
4. 点击「Create new secret key」
5. 复制 Key (格式: `sk-xxxxxxxx`)

**配置**:
```bash
export OPENAI_API_KEY="your-openai-api-key"
```

**定价**: $0.002-0.06 / 1K tokens (根据模型)

---

### 3. SiliconFlow - 国内替代 🇨🇳
**特点**: 国内稳定，多种模型可选

**获取 API Key**:
1. 访问 https://siliconflow.cn/
2. 注册账号
3. 进入「API 密钥」
4. 创建新密钥
5. 复制 Key

**配置**:
```bash
export OPENAI_API_KEY="your-siliconflow-key"
export OPENAI_BASE_URL="https://api.siliconflow.cn/v1"
```

**定价**: 免费额度 + 付费套餐

---

## 🛠️ 配置步骤

### 步骤 1: 获取 API Key
选择上面的任一服务，获取有效的 API Key

### 步骤 2: 设置环境变量

**临时设置 (当前终端)**:
```bash
export KIMI_API_KEY="your-api-key-here"
```

**永久设置 (推荐)**:

编辑 `~/.zshrc` 或 `~/.bash_profile`:
```bash
echo 'export KIMI_API_KEY="your-api-key-here"' >> ~/.zshrc
source ~/.zshrc
```

### 步骤 3: 启动服务器
```bash
cd hey-amp-app
node kimi-api-server.js
```

### 步骤 4: 验证连接
```bash
curl http://localhost:3458/api/health
```

预期响应:
```json
{
  "status": "ok",
  "kimi": {
    "status": "ok",
    "model": "kimi-k2.5"
  }
}
```

---

## 🧪 测试 API

### 测试文案生成
```bash
curl -X POST http://localhost:3458/api/agents/copywriter \
  -H "Content-Type: application/json" \
  -d '{"topic":"AI个人助理","platform":"xiaohongshu"}'
```

### 测试通用对话
```bash
curl -X POST http://localhost:3458/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"你好，请介绍一下自己"}'
```

---

## 💡 当前状态

即使没有有效的 API Key，Hey Amp 也能正常工作：

| 功能 | 状态 | 说明 |
|------|------|------|
| 基础对话 | ✅ | 使用本地模拟 |
| 文案生成 | ✅ | 使用模板 + 模拟 |
| 任务记录 | ✅ | 完全本地 |
| 提醒功能 | ✅ | 完全本地 |
| AI 增强回复 | ⚠️ | 需要有效 API Key |

---

## 🆘 故障排除

### 问题: "Invalid Authentication"
**原因**: API Key 无效或过期
**解决**: 
1. 检查 Key 是否正确复制
2. 确认 Key 未过期
3. 确认账户有余额

### 问题: "Connection refused"
**原因**: 网络问题或服务不可用
**解决**:
1. 检查网络连接
2. 尝试使用 VPN (针对 OpenAI)
3. 切换到国内服务 (Kimi/SiliconFlow)

### 问题: "Insufficient quota"
**原因**: 账户余额不足
**解决**: 充值账户或降低调用频率

---

## 📊 费用估算

假设每天使用 100 次，平均每次 1000 tokens:

| 服务 | 单价 | 日费用 | 月费用 |
|------|------|--------|--------|
| Kimi | ¥0.012/1K | ¥1.2 | ¥36 |
| OpenAI GPT-4 | $0.03/1K | $3 | $90 |
| SiliconFlow | ¥0.006/1K | ¥0.6 | ¥18 |

---

## 🎯 建议

1. **开发测试**: 使用当前混合模式即可
2. **生产环境**: 建议配置 Kimi API (国内稳定)
3. **预算有限**: 使用 SiliconFlow (有免费额度)
4. **功能最全**: 使用 OpenAI (需要国际网络)

---

**需要帮助获取 API Key？** 告诉我你倾向哪个服务，我可以提供更详细的指导！
