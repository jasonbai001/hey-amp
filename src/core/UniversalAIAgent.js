/**
 * Universal AI Agent with Error Handling
 * 支持多个 AI 服务，自动降级
 */

const GeminiAgent = require('./GeminiAgent');

class UniversalAIAgent {
  constructor() {
    this.gemini = null;
    this.fallbackMode = false;
    
    // 尝试初始化 Gemini
    if (process.env.GEMINI_API_KEY) {
      try {
        this.gemini = new GeminiAgent();
        console.log('✅ Gemini API configured');
      } catch (e) {
        console.log('⚠️  Gemini init failed:', e.message);
      }
    } else {
      console.log('⚠️  No GEMINI_API_KEY found');
    }
  }

  // 检查 API 状态
  async checkStatus() {
    const status = {
      gemini: false,
      fallback: true,
      mode: 'fallback'
    };
    
    if (this.gemini) {
      try {
        const geminiStatus = await this.gemini.checkStatus();
        status.gemini = geminiStatus.status === 'ok';
        if (status.gemini) {
          status.mode = 'gemini';
        }
      } catch (e) {
        console.log('Gemini check failed:', e.message);
      }
    }
    
    return status;
  }

  // 智能回复（优先 Gemini，降级到模拟）
  async chatWithAmp(userMessage, agentType = 'default') {
    // 尝试 Gemini
    if (this.gemini) {
      try {
        const result = await this.gemini.chatWithAmp(userMessage);
        return {
          content: result.content,
          source: 'gemini',
          model: result.model,
          timestamp: new Date().toISOString()
        };
      } catch (error) {
        console.log('Gemini failed, using fallback:', error.message);
      }
    }
    
    // 降级到模拟
    return this.simulateResponse(userMessage, agentType);
  }

  // 生成文案
  async generateCopy(topic, platform = 'xiaohongshu') {
    if (this.gemini) {
      try {
        const prompt = `Create a ${platform} post about "${topic}". Style: casual, friendly, use emojis, include hashtags. Make it engaging.`;
        const result = await this.gemini.generateContent(prompt);
        return {
          agent: 'copywriter',
          topic,
          platform,
          content: result.candidates[0].content.parts[0].text,
          source: 'gemini',
          timestamp: new Date().toISOString()
        };
      } catch (error) {
        console.log('Gemini copy failed, using fallback:', error.message);
      }
    }
    
    return this.simulateCopy(topic, platform);
  }

  // 模拟回复
  simulateResponse(userMessage, agentType) {
    const responses = {
      default: `收到！"${userMessage}"这事儿我记下了 👍

我是 Hey Amp，现在使用本地模拟模式。虽然我没有连接到 AI 大模型，但我依然可以帮你：
📝 记录想法和任务
⏰ 设置提醒
📊 整理信息

提示：配置 GEMINI_API_KEY 环境变量后，我将使用 Google Gemini AI 为你提供更智能的服务！`,

      copywriter: `✍️ 【模拟模式】文案生成

主题：${userMessage}

【小红书风格】
姐妹们！最近发现了一个超实用的${userMessage}，简直是打工人的救星！✨

💡 使用体验：
• 效率直接翻倍
• 操作简单好上手
• 效果立竿见影

😍 用了之后老板都夸我变厉害了

#打工人 #效率工具 #职场神器

---
💡 提示：配置 GEMINI_API_KEY 后可生成更高质量、更个性化的文案！`,

      researcher: `🔍 【模拟模式】研究报告

研究主题：${userMessage}

【核心发现】
1. 市场正在快速增长
2. 竞争格局较为分散
3. 存在差异化机会

【建议】
• 关注用户需求痛点
• 建立核心竞争力
• 持续迭代优化

---
💡 提示：配置 GEMINI_API_KEY 后可获得深度 AI 分析！`
    };

    return {
      content: responses[agentType] || responses.default,
      source: 'simulation',
      timestamp: new Date().toISOString()
    };
  }

  // 模拟文案
  simulateCopy(topic, platform) {
    const templates = {
      xiaohongshu: `姐妹们！最近发现了一个超实用的${topic}，简直是打工人的救星！✨

💡 使用体验：
• 效率直接翻倍
• 操作简单好上手  
• 效果立竿见影

😍 用了之后老板都夸我变厉害了

#打工人 #效率工具 #${topic.replace(/\s+/g, '')} #职场神器

---
💡 提示：配置 GEMINI_API_KEY 后可生成更个性化的高质量文案！`,

      wechat: `今天想和大家聊聊 ${topic}

最近一直在用，真的帮了我大忙

简单分享几点感受：
✓ 确实好用
✓ 省时省力
✓ 值得尝试

有兴趣的朋友可以了解一下～

---
💡 提示：配置 GEMINI_API_KEY 后可生成更专业的内容！`
    };

    return {
      agent: 'copywriter',
      topic,
      platform,
      content: templates[platform] || templates.xiaohongshu,
      source: 'simulation',
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = UniversalAIAgent;

// 测试
if (require.main === module) {
  const agent = new UniversalAIAgent();
  
  console.log('🧪 Testing Universal AI Agent...\n');
  
  agent.checkStatus().then(status => {
    console.log('Status:', JSON.stringify(status, null, 2));
    console.log('\n📝 Testing chat...');
    return agent.chatWithAmp('你好，请介绍一下自己', 'default');
  }).then(result => {
    console.log('\n✅ Response (source: ' + result.source + '):');
    console.log(result.content);
  }).catch(err => {
    console.error('❌ Error:', err.message);
  });
}
