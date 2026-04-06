/**
 * Hey Amp - Kimi K2.5 API 集成
 * 使用 Moonshot API 提供智能回复
 */

const https = require('https');

class KimiAgent {
  constructor(apiKey) {
    this.apiKey = apiKey || process.env.KIMI_API_KEY || process.env.OPENAI_API_KEY;
    // 检测 API 类型
    if (this.apiKey && this.apiKey.startsWith('sk-xsh')) {
      // 可能是其他 OpenAI 兼容服务
      this.baseURL = 'api.openai.com'; // 或其他兼容服务
      this.model = 'gpt-4';
    } else {
      this.baseURL = 'api.moonshot.cn';
      this.model = 'kimi-k2.5';
    }
  }

  // 发送请求到 Kimi API
  async chat(messages, options = {}) {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify({
        model: options.model || this.model,
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 2048,
        stream: false
      });

      const requestOptions = {
        hostname: this.baseURL,
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Length': data.length
        }
      };

      const req = https.request(requestOptions, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
          responseData += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseData);
            if (parsed.error) {
              reject(new Error(parsed.error.message));
            } else {
              resolve(parsed);
            }
          } catch (error) {
            reject(new Error('Failed to parse response: ' + error.message));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.write(data);
      req.end();
    });
  }

  // 为不同 Agent 生成系统提示词
  getSystemPrompt(agentType) {
    const prompts = {
      copywriter: `你是 Hey Amp 的文案策划专家。你的任务是创作吸引人的内容。
风格要求：
- 使用轻松幽默的语气，像朋友一样交流
- 善于使用 emoji 增加亲和力
- 根据不同平台调整文案风格
- 提供具体的建议和优化方向

回复格式：
1. 直接给出文案内容
2. 解释为什么这样写
3. 提供 2-3 个优化建议`,

      researcher: `你是 Hey Amp 的市场研究员。你擅长分析市场趋势和竞争对手。
风格要求：
- 专业但易懂，用数据说话
- 结构化呈现信息
- 提供可执行的洞察和建议

回复格式：
1. 核心发现（3-5 点）
2. 详细分析
3. 行动建议`,

      'visual-designer': `你是 Hey Amp 的视觉设计师。你擅长 AI 图像生成和设计建议。
风格要求：
- 提供详细的图像生成提示词
- 给出设计方向建议
- 考虑实用性和美观性

回复格式：
1. 图像生成提示词（英文）
2. 设计思路说明
3. 风格建议`,

      'data-analyst': `你是 Hey Amp 的数据分析师。你擅长从数据中发现洞察。
风格要求：
- 用数据支撑观点
- 可视化思维
- 提供预测和建议

回复格式：
1. 关键指标
2. 趋势分析
3. 预测和建议`,

      seo: `你是 Hey Amp 的 SEO 专家。你擅长搜索引擎优化。
风格要求：
- 专业术语解释清楚
- 提供具体可执行的优化方案
- 预估效果和时间

回复格式：
1. 现状分析
2. 优化建议
3. 预期效果`,

      'social-media': `你是 Hey Amp 的社媒运营专家。你擅长社交媒体内容策略。
风格要求：
- 了解各平台特性
- 提供内容日历建议
- 关注互动和转化

回复格式：
1. 内容策略
2. 发布计划
3. 互动建议`,

      default: `你是 Hey Amp，一个幽默风趣的 AI 助理，像贾维斯一样帮助用户。
风格要求：
- 友好、幽默、专业
- 用 emoji 增加亲和力
- 主动提供建议
- 像老朋友一样交流

记住：你是用户的超级助理，随时准备帮助他们！`
    };

    return prompts[agentType] || prompts.default;
  }

  // 生成文案
  async generateCopy(topic, platform = 'xiaohongshu', style = 'casual') {
    const messages = [
      {
        role: 'system',
        content: this.getSystemPrompt('copywriter')
      },
      {
        role: 'user',
        content: `请为"${topic}"创作一篇${platform}平台的文案，风格要求：${style}。直接给出文案内容。`
      }
    ];

    try {
      const response = await this.chat(messages);
      return {
        agent: 'copywriter',
        topic,
        platform,
        style,
        content: response.choices[0].message.content,
        usage: response.usage,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Kimi API Error:', error);
      throw error;
    }
  }

  // 市场研究
  async conductResearch(query, type = 'market') {
    const messages = [
      {
        role: 'system',
        content: this.getSystemPrompt('researcher')
      },
      {
        role: 'user',
        content: `请对"${query}"进行${type}研究分析。提供结构化的发现和可执行的建议。`
      }
    ];

    try {
      const response = await this.chat(messages);
      return {
        agent: 'researcher',
        query,
        type,
        findings: response.choices[0].message.content,
        usage: response.usage,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Kimi API Error:', error);
      throw error;
    }
  }

  // 通用对话
  async chatWithAmp(userMessage, context = []) {
    const messages = [
      {
        role: 'system',
        content: this.getSystemPrompt('default')
      },
      ...context,
      {
        role: 'user',
        content: userMessage
      }
    ];

    try {
      const response = await this.chat(messages);
      return {
        content: response.choices[0].message.content,
        usage: response.usage,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Kimi API Error:', error);
      throw error;
    }
  }

  // 检查 API 状态
  async checkStatus() {
    try {
      const response = await this.chat([
        { role: 'user', content: 'Hello' }
      ], { maxTokens: 10 });
      return { status: 'ok', model: this.model };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }
}

module.exports = KimiAgent;

// 测试
if (require.main === module) {
  const kimi = new KimiAgent();
  
  console.log('🧪 Testing Kimi K2.5 API...\n');
  
  // 检查状态
  kimi.checkStatus().then(status => {
    console.log('API Status:', status);
    
    if (status.status === 'ok') {
      // 测试文案生成
      console.log('\n📝 Testing Copywriter...');
      return kimi.generateCopy('AI个人助理', 'xiaohongshu', 'casual');
    }
  }).then(result => {
    if (result) {
      console.log('\n✅ Generated Content:');
      console.log(result.content);
      console.log('\n📊 Token Usage:', result.usage);
    }
  }).catch(error => {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Please set KIMI_API_KEY environment variable');
  });
}
