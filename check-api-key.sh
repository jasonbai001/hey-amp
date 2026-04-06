#!/bin/bash
#
# API Key 状态检查脚本
#

echo "🔍 API Key 状态检查"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# 检查环境变量
if [ -z "$KIMI_API_KEY" ]; then
    echo "❌ KIMI_API_KEY 未设置"
    echo ""
    echo "设置方法:"
    echo "  export KIMI_API_KEY=\"your-api-key\""
    exit 1
fi

echo "✅ KIMI_API_KEY 已设置"
echo "Key 前缀: ${KIMI_API_KEY:0:15}..."
echo ""

# 测试 API 连接
echo "🧪 测试 Kimi API 连接..."
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST https://api.moonshot.cn/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $KIMI_API_KEY" \
  -d '{
    "model": "kimi-k2.5",
    "messages": [{"role": "user", "content": "Hi"}],
    "max_tokens": 5
  }' 2>/dev/null)

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

echo "HTTP 状态码: $HTTP_CODE"
echo ""

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ API Key 有效！"
    echo ""
    echo "响应预览:"
    echo "$BODY" | head -c 200
    echo ""
    exit 0
else
    echo "❌ API Key 无效"
    echo ""
    echo "错误信息:"
    echo "$BODY" | python3 -m json.tool 2>/dev/null || echo "$BODY"
    echo ""
    echo "可能原因:"
    echo "  1. Key 已过期"
    echo "  2. Key 被撤销"
    echo "  3. 账户余额不足"
    echo "  4. 账户被限制"
    echo ""
    echo "建议:"
    echo "  • 访问 https://platform.moonshot.ai/ 检查账户状态"
    echo "  • 创建新的 API Key"
    echo "  • 或考虑使用 SiliconFlow (国内免费额度)"
    exit 1
fi
