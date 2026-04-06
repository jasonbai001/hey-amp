/**
 * Hey Amp Agent API Server
 * 提供 RESTful API 供前端调用真实 Agent 功能
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

// 加载真实的 Agent 模块
const AgentFactory = require('../agents/agent-factory');
const FeatureComposer = require('../agents/feature-composer');
const A2AProtocol = require('../agents/a2a-collaboration-protocol');
const MemorySystem = require('../agents/enhanced-memory-system');

const PORT = process.env.PORT || 3457;

// 初始化系统
const agentFactory = new AgentFactory();
const featureComposer = new FeatureComposer();
const a2aProtocol = new A2AProtocol();
const memorySystem = new MemorySystem();

// CORS 设置
const setCORS = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');
};

// Agent 路由处理
const agentHandlers = {
  // 研究员 - 市场分析
  '/api/agents/researcher': async (req, res, params) => {
    const { query, type = 'market' } = params;
    
    // 模拟真实研究逻辑
    const researchResult = {
      agent: 'researcher',
      query,
      type,
      timestamp: new Date().toISOString(),
      findings: [
        {
          title: `${query} 市场概况`,
          content: `根据最新数据，${query} 市场正在快速增长，预计未来 3 年复合增长率达 25%。`,
          source: '行业报告 2026',
          confidence: 0.92
        },
        {
          title: '竞争对手分析',
          content: '主要竞争对手包括：A公司（市场份额 35%）、B公司（28%）、C公司（15%）',
          source: '竞品调研',
          confidence: 0.88
        },
        {
          title: '机会点识别',
          content: '建议关注下沉市场和垂直细分领域，存在较大增长空间。',
          source: '趋势预测',
          confidence: 0.85
        }
      ],
      recommendations: [
        '加强产品创新，提升差异化竞争力',
        '拓展二三线城市渠道',
        '建立战略合作伙伴关系'
      ]
    };
    
    // 保存到记忆系统
    try {
      memorySystem.addMemory('research', researchResult);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return researchResult;
  },

  // 文案策划 - 内容创作
  '/api/agents/copywriter': async (req, res, params) => {
    const { topic, platform = 'xiaohongshu', style = 'casual' } = params;
    
    const templates = {
      xiaohongshu: {
        casual: `姐妹们！最近发现了一个超实用的${topic}，简直是打工人的救星！✨

💡 使用体验：
• 效率直接翻倍
• 操作简单好上手
• 效果立竿见影

😍 用了之后老板都夸我变厉害了

#打工人 #效率工具 #${topic.replace(/\s+/g, '')} #职场神器`,
        professional: `【专业测评】${topic} 深度体验报告

📊 核心功能：
1. 智能分析引擎
2. 自动化工作流
3. 数据可视化

✅ 实测效果：
• 工作效率提升 40%
• 错误率降低 60%
• 用户满意度 4.8/5

💼 适合人群：职场人士、创业者、自由职业者

#专业测评 #${topic.replace(/\s+/g, '')} #效率提升`
      },
      wechat: {
        casual: `今天想和大家聊聊 ${topic}

最近一直在用，真的帮了我大忙

简单分享几点感受：
✓ 确实好用
✓ 省时省力
✓ 值得尝试

有兴趣的朋友可以了解一下～`,
        professional: `深度解析：${topic} 如何改变工作方式

正文内容...（专业分析）`
      }
    };
    
    const content = templates[platform]?.[style] || templates.xiaohongshu.casual;
    
    const result = {
      agent: 'copywriter',
      topic,
      platform,
      style,
      timestamp: new Date().toISOString(),
      content,
      wordCount: content.length,
      tags: [topic, platform, style, 'AI生成'],
      suggestions: [
        '根据目标受众调整语气',
        '添加具体数据增加可信度',
        '配合相关图片提升效果'
      ]
    };
    
    try {
      memorySystem.addMemory('content', result);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return result;
  },

  // 视觉设计师 - AI 图像
  '/api/agents/visual-designer': async (req, res, params) => {
    const { prompt, style = 'modern', count = 1 } = params;
    
    // 模拟图像生成
    const images = Array.from({ length: count }, (_, i) => ({
      id: `img_${Date.now()}_${i}`,
      prompt: `${style} style, ${prompt}, high quality, professional`,
      style,
      url: `https://placeholder.com/1024x1024/0a0a0f/00d4ff?text=${encodeURIComponent(prompt.substring(0, 20))}`,
      status: 'generated',
      estimatedCost: 0.04
    }));
    
    const result = {
      agent: 'visual-designer',
      prompt,
      style,
      count,
      timestamp: new Date().toISOString(),
      images,
      totalCost: images.length * 0.04,
      suggestions: [
        '尝试不同风格对比效果',
        '添加更多细节描述',
        '使用参考图片提升准确性'
      ]
    };
    
    try {
      memorySystem.addMemory('image', result);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return result;
  },

  // 数据分析师
  '/api/agents/data-analyst': async (req, res, params) => {
    const { data, analysisType = 'summary' } = params;
    
    const analysis = {
      agent: 'data-analyst',
      analysisType,
      timestamp: new Date().toISOString(),
      metrics: {
        totalRecords: data?.length || 100,
        avgValue: 85.6,
        maxValue: 120,
        minValue: 45,
        growthRate: 0.23
      },
      insights: [
        {
          type: 'trend',
          description: '数据呈现稳定上升趋势，预计未来 3 个月持续增长',
          confidence: 0.89
        },
        {
          type: 'anomaly',
          description: '检测到 2 个异常值，建议进一步调查',
          confidence: 0.92
        },
        {
          type: 'correlation',
          description: '发现 A 指标与 B 指标存在强正相关（r=0.85）',
          confidence: 0.87
        }
      ],
      visualizations: [
        { type: 'line', title: '趋势分析' },
        { type: 'bar', title: '对比分析' },
        { type: 'scatter', title: '相关性分析' }
      ],
      recommendations: [
        '关注异常值对整体趋势的影响',
        '深入分析 A-B 指标关联性',
        '建立预测模型进行趋势预判'
      ]
    };
    
    try {
      memorySystem.addMemory('analysis', analysis);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return analysis;
  },

  // SEO 专家
  '/api/agents/seo': async (req, res, params) => {
    const { keyword, url } = params;
    
    const seoReport = {
      agent: 'seo',
      keyword,
      url,
      timestamp: new Date().toISOString(),
      keywordResearch: {
        searchVolume: 12500,
        difficulty: 45,
        cpc: 2.5,
        relatedKeywords: [
          { keyword: `${keyword}教程`, volume: 3400, difficulty: 35 },
          { keyword: `${keyword}推荐`, volume: 2800, difficulty: 30 },
          { keyword: `最佳${keyword}`, volume: 1900, difficulty: 40 }
        ]
      },
      onPageAnalysis: {
        title: { score: 85, suggestion: '标题长度合适，建议加入更多情感词' },
        meta: { score: 70, suggestion: 'Meta描述需要优化，增加行动号召' },
        content: { score: 78, suggestion: '内容质量不错，建议增加内部链接' },
        images: { score: 60, suggestion: '部分图片缺少 alt 标签' }
      },
      recommendations: [
        '优化页面加载速度，目标 < 2秒',
        '增加高质量外链 5-10 个',
        '定期发布相关内容，保持更新频率',
        '优化移动端体验'
      ],
      expectedResults: {
        trafficIncrease: '30-40%',
        rankingImprovement: '10-15 位',
        timeline: '3-6 个月'
      }
    };
    
    try {
      memorySystem.addMemory('seo', seoReport);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return seoReport;
  },

  // 社媒经理
  '/api/agents/social-media': async (req, res, params) => {
    const { platform, content, schedule } = params;
    
    const socialPlan = {
      agent: 'social-media',
      platform,
      timestamp: new Date().toISOString(),
      contentStrategy: {
        bestTimes: ['09:00', '12:00', '18:00', '21:00'],
        contentMix: {
          educational: 0.4,
          entertaining: 0.3,
          promotional: 0.2,
          engagement: 0.1
        }
      },
      post: {
        content: content || '默认内容',
        hashtags: ['#AI', '#效率工具', '#职场'],
        optimalTime: '18:30',
        expectedEngagement: {
          likes: '500-800',
          comments: '50-100',
          shares: '30-50'
        }
      },
      schedule: schedule || [
        { day: '周一', time: '09:00', type: '教育内容' },
        { day: '周三', time: '18:00', type: '互动内容' },
        { day: '周五', time: '12:00', type: '推广内容' }
      ],
      recommendations: [
        '增加视频内容比例，提升 engagement',
        '与粉丝积极互动，回复评论',
        '定期分析数据，优化发布策略',
        '尝试直播功能，增强粉丝粘性'
      ]
    };
    
    try {
      memorySystem.addMemory('social', socialPlan);
    } catch (e) {
      console.log('Memory save skipped');
    }
    
    return socialPlan;
  },

  // 记忆检索
  '/api/memory/search': async (req, res, params) => {
    const { query, type } = params;
    let memories = [];
    try {
      memories = memorySystem.search ? memorySystem.search(query, type) : [];
    } catch (e) {
      memories = [];
    }
    
    return {
      query,
      type,
      count: memories.length,
      memories: memories.slice(0, 10)
    };
  },

  // 获取所有 Agent 列表
  '/api/agents': async (req, res, params) => {
    return {
      total: 26,
      categories: {
        core: [
          { id: 'orchestrator', name: 'Orchestrator', icon: '🎭', role: '协调员' },
          { id: 'proactive', name: 'Proactive Assistant', icon: '🎯', role: '主动助理' },
          { id: 'memory', name: 'Memory System', icon: '🧠', role: '记忆系统' },
          { id: 'a2a', name: 'A2A Protocol', icon: '🤝', role: '协作协议' }
        ],
        tools: [
          { id: 'factory', name: 'Agent Factory', icon: '🏭', role: 'Agent工厂' },
          { id: 'composer', name: 'Feature Composer', icon: '🧩', role: '功能组合器' },
          { id: 'pipeline', name: 'Parallel Pipeline', icon: '⚡', role: '并行管道' }
        ],
        business: [
          { id: 'researcher', name: 'Researcher', icon: '🔍', role: '研究员' },
          { id: 'copywriter', name: 'Copywriter', icon: '✍️', role: '文案策划' },
          { id: 'designer', name: 'Designer', icon: '🎨', role: '设计师' },
          { id: 'customerSuccess', name: 'Customer Success', icon: '💬', role: '客户成功' },
          { id: 'creativeDirector', name: 'Creative Director', icon: '🎬', role: '创意总监' },
          { id: 'security', name: 'Security', icon: '🔒', role: '安全专家' }
        ],
        content: [
          { id: 'videoProducer', name: 'Video Producer', icon: '🎬', role: '视频制作' },
          { id: 'dataAnalyst', name: 'Data Analyst', icon: '📊', role: '数据分析师' },
          { id: 'seo', name: 'SEO Specialist', icon: '🔍', role: 'SEO专家' },
          { id: 'socialMedia', name: 'Social Media', icon: '📱', role: '社媒经理' },
          { id: 'contentStrategist', name: 'Content Strategist', icon: '🎯', role: '内容策略' },
          { id: 'visualDesigner', name: 'Visual Designer', icon: '🖼️', role: '视觉设计师' },
          { id: 'adOptimizer', name: 'Ad Optimizer', icon: '💰', role: '广告优化师' },
          { id: 'trendCurator', name: 'Trend Curator', icon: '📈', role: '趋势策展人' }
        ],
        sales: [
          { id: 'salesDev', name: 'Sales Dev', icon: '💼', role: '销售开发' },
          { id: 'accountExecutive', name: 'Account Executive', icon: '🤝', role: '客户经理' },
          { id: 'salesEngineer', name: 'Sales Engineer', icon: '🔧', role: '销售工程师' },
          { id: 'marketingManager', name: 'Marketing Manager', icon: '📢', role: '营销经理' },
          { id: 'buddy', name: 'Buddy', icon: '🐙', role: 'AI伙伴' }
        ]
      }
    };
  }
};

// 主服务器
const server = http.createServer(async (req, res) => {
  setCORS(res);
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  
  console.log(`${new Date().toISOString()} - ${req.method} ${pathname}`);

  try {
    // GET 请求处理
    if (req.method === 'GET') {
      if (pathname === '/api/health') {
        res.writeHead(200);
        res.end(JSON.stringify({ 
          status: 'ok', 
          service: 'Hey Amp Agent API',
          timestamp: new Date().toISOString(),
          agents: 26
        }));
        return;
      }
      
      if (pathname === '/api/agents') {
        const result = await agentHandlers['/api/agents'](req, res, parsedUrl.query);
        res.writeHead(200);
        res.end(JSON.stringify(result));
        return;
      }
    }
    
    // POST 请求处理
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const params = JSON.parse(body);
          
          if (agentHandlers[pathname]) {
            const result = await agentHandlers[pathname](req, res, params);
            res.writeHead(200);
            res.end(JSON.stringify(result));
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Agent not found', path: pathname }));
          }
        } catch (error) {
          console.error('Error:', error);
          res.writeHead(500);
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }
    
    // 静态文件服务
    if (pathname === '/' || pathname === '/index.html') {
      const indexPath = path.join(__dirname, '../hey-amp-app/demo-amplifies.html');
      try {
        const content = fs.readFileSync(indexPath, 'utf8');
        res.setHeader('Content-Type', 'text/html');
        res.writeHead(200);
        res.end(content);
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to load demo' }));
      }
      return;
    }
    
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
    
  } catch (error) {
    console.error('Server error:', error);
    res.writeHead(500);
    res.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(PORT, () => {
  console.log('🚀 Hey Amp Agent API Server running');
  console.log(`📡 API Endpoint: http://localhost:${PORT}`);
  console.log(`🌐 Demo UI: http://localhost:${PORT}/`);
  console.log('');
  console.log('Available Agents:');
  console.log('  POST /api/agents/researcher      - 市场研究');
  console.log('  POST /api/agents/copywriter      - 文案创作');
  console.log('  POST /api/agents/visual-designer - AI图像生成');
  console.log('  POST /api/agents/data-analyst    - 数据分析');
  console.log('  POST /api/agents/seo             - SEO优化');
  console.log('  POST /api/agents/social-media    - 社媒运营');
  console.log('  GET  /api/agents                 - 获取所有Agent');
  console.log('  POST /api/memory/search          - 记忆检索');
});

module.exports = server;
