/**
 * Hey Amp API Server with Kimi K2.5 Integration
 * 集成 Moonshot Kimi API 提供智能回复
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const KimiAgent = require('./src/core/KimiAgent');

const PORT = process.env.PORT || 3458;

// 初始化 Kimi Agent
const kimiAgent = new KimiAgent(process.env.KIMI_API_KEY);

// CORS 设置
const setCORS = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');
};

// 解析请求体
const parseBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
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
    // 健康检查
    if (pathname === '/api/health') {
      const kimiStatus = await kimiAgent.checkStatus();
      res.writeHead(200);
      res.end(JSON.stringify({
        status: 'ok',
        service: 'Hey Amp + Kimi K2.5',
        timestamp: new Date().toISOString(),
        kimi: kimiStatus
      }));
      return;
    }

    // 获取所有 Agent 列表
    if (pathname === '/api/agents' && req.method === 'GET') {
      res.writeHead(200);
      res.end(JSON.stringify({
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
      }));
      return;
    }

    // 文案生成 - 使用 Kimi API
    if (pathname === '/api/agents/copywriter' && req.method === 'POST') {
      const params = await parseBody(req);
      
      if (!process.env.KIMI_API_KEY) {
        res.writeHead(500);
        res.end(JSON.stringify({ 
          error: 'KIMI_API_KEY not configured',
          message: 'Please set KIMI_API_KEY environment variable'
        }));
        return;
      }

      try {
        const result = await kimiAgent.generateCopy(
          params.topic || 'AI产品',
          params.platform || 'xiaohongshu',
          params.style || 'casual'
        );
        res.writeHead(200);
        res.end(JSON.stringify(result));
      } catch (error) {
        console.error('Kimi API Error:', error);
        res.writeHead(500);
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    // 市场研究 - 使用 Kimi API
    if (pathname === '/api/agents/researcher' && req.method === 'POST') {
      const params = await parseBody(req);
      
      if (!process.env.KIMI_API_KEY) {
        res.writeHead(500);
        res.end(JSON.stringify({ 
          error: 'KIMI_API_KEY not configured'
        }));
        return;
      }

      try {
        const result = await kimiAgent.conductResearch(
          params.query || '市场分析',
          params.type || 'market'
        );
        res.writeHead(200);
        res.end(JSON.stringify(result));
      } catch (error) {
        console.error('Kimi API Error:', error);
        res.writeHead(500);
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    // 通用对话 - 使用 Kimi API
    if (pathname === '/api/chat' && req.method === 'POST') {
      const params = await parseBody(req);
      
      if (!process.env.KIMI_API_KEY) {
        res.writeHead(500);
        res.end(JSON.stringify({ 
          error: 'KIMI_API_KEY not configured'
        }));
        return;
      }

      try {
        const result = await kimiAgent.chatWithAmp(
          params.message || 'Hello',
          params.context || []
        );
        res.writeHead(200);
        res.end(JSON.stringify(result));
      } catch (error) {
        console.error('Kimi API Error:', error);
        res.writeHead(500);
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    // 静态文件服务
    if (pathname === '/' || pathname === '/index.html') {
      const indexPath = path.join(__dirname, 'demo-kimi.html');
      try {
        const content = fs.readFileSync(indexPath, 'utf8');
        res.setHeader('Content-Type', 'text/html');
        res.writeHead(200);
        res.end(content);
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Demo not found' }));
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
  console.log('🚀 Hey Amp + Kimi K2.5 API Server');
  console.log(`📡 API Endpoint: http://localhost:${PORT}`);
  console.log(`🌐 Demo UI: http://localhost:${PORT}/`);
  console.log('');
  console.log('Environment:');
  console.log(`  KIMI_API_KEY: ${process.env.KIMI_API_KEY ? '✅ Configured' : '❌ Not set'}`);
  console.log('');
  console.log('Available Endpoints:');
  console.log('  GET  /api/health           - 健康检查');
  console.log('  GET  /api/agents           - 获取所有Agent');
  console.log('  POST /api/agents/copywriter - 文案生成 (Kimi)');
  console.log('  POST /api/agents/researcher - 市场研究 (Kimi)');
  console.log('  POST /api/chat             - 通用对话 (Kimi)');
});

module.exports = server;
