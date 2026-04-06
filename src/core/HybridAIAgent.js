/**
 * Hybrid AI Agent
 * 优先使用真实 API，失败时回退到本地模拟
 */

const UniversalAIAgent = require('./UniversalAIAgent');

class HybridAIAgent {
  constructor(config = {}) {
    this.realAgent = null;
    this.useRealAPI = false;
    
    // 尝试初始化真实 AI
    try {
      this.realAgent = new UniversalAIAgent(config);
      console.log('🤖 Hybrid Agent: Real AI available');
    } catch (e) {
      console.log('⚠️  Hybrid Agent: Using local simulation');
    }
  }

  // 检查是否可以使用真实 API
  async checkRealAPI() {
    if (!this.realAgent) return false;
    
    try {
      const status = await this.realAgent.checkStatus();
      this.useRealAPI = status.status === 'ok';
      return this.useRealAPI;
    } catch (e) {
      this.useRealAPI = false;
      return false;
    }
  }

  // 智能回复（优先真实 API，回退模拟）
  async chatWithAmp(userMessage, agentType = 'default') {
    // 先尝试真实 API
    if (this.realAgent) {
      try {
        const result = await this.realAgent.chatWithAmp(userMessage, agentType);
        if (result && result.content) {
          return { ...result, source: 'real-ai' };
        }
      } catch (e) {
        console.log('⚠️  Real AI failed, using simulation');
      }
    }
    
    // 回退到模拟
    return this.simulateResponse(userMessage, agentType);
  }

  // 生成文案（优先真实 API，回退模拟）
  async generateCopy(topic, platform = 'xiaohongshu') {
    // 尝试真实 API
    if (this.realAgent) {
      try {
        const result = await this.realAgent.generateCopy(topic, platform);
        if (result && result.content) {
          return { ...result, source: 'real-ai' };
        }
      } catch (e) {
        console.log('⚠️  Real AI failed, using simulation');
      }
    }
    
    // 回退到模拟
    return this.simulateCopy(topic, platform);
  }

  // 模拟回复
  simulateResponse(userMessage, agentType) {
    const responses = {
      default: `收到！"${userMessage}"这事儿我记下了 👍

我是 Hey Amp，虽然我现在使用的是本地模拟模式，但我依然可以帮你：
📝 记录想法和任务
⏰ 设置提醒
📊 整理信息

如果你配置了有效的 AI API Key，我将使用更强大的 AI 模型为你服务！`,

      copywriter: `✍️ 模拟文案生成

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
💡 提示：配置 API Key 后可生成更高质量的文案`,

      researcher: `🔍 模拟研究报告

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
💡 提示：配置 API Key 后可获得深度分析`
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
💡 提示：配置 API Key 后可生成更个性化的高质量文案`,

      wechat: `今天想和大家聊聊 ${topic}

最近一直在用，真的帮了我大忙

简单分享几点感受：
✓ 确实好用
✓ 省时省力
✓ 值得尝试

有兴趣的朋友可以了解一下～

---
💡 提示：配置 API Key 后可生成更专业的内容`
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

  // 获取状态
  async getStatus() {
    const realAvailable = await this.checkRealAPI();
    return {
      realAI: realAvailable,
      simulation: true,
      mode: realAvailable ? 'hybrid' : 'simulation-only'
    };
  }
}

module.exports = HybridAIAgent;

// 测试
if (require.main === module) {
  const agent = new HybridAIAgent();
  
  console.log('🧪 Testing Hybrid Agent...\n');
  
  agent.getStatus().then(status => {
    console.log('Status:', status);
    console.log('\n📝 Testing chat...');
    return agent.chatWithAmp('你好，请介绍一下自己', 'default');
  }).then(result => {
    console.log('\n✅ Response:');
    console.log(result.content);
    console.log('\n📊 Source:', result.source);
  }).catch(err => {
    console.error('❌ Error:', err.message);
  });
}
