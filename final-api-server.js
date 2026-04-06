/**
 * Hey Amp API Server - Final Version
 * 集成 Gemini API + 自动降级
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const UniversalAIAgent = require('./src/core/UniversalAIAgent');

const PORT = process.env.PORT || 3459;

// 初始化 AI Agent
const aiAgent = new UniversalAIAgent();

// CORS
const setCORS = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');
};

// 解析请求体
const parseBody = (req) => new Promise((resolve) => {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try { resolve(JSON.parse(body || '{}')); }
    catch (e) { resolve({}); }
  });
});

// 服务器
const server = http.createServer(async (req, res) => {
  setCORS(res);
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const pathname = url.parse(req.url).pathname;
  console.log(`${new Date().toISOString()} - ${req.method} ${pathname}`);

  try {
    // 健康检查
    if (pathname === '/api/health') {
      const status = await aiAgent.checkStatus();
      res.writeHead(200);
      res.end(JSON.stringify({
        status: 'ok',
        service: 'Hey Amp',
        ai: status,
        timestamp: new Date().toISOString()
      }));
      return;
    }

    // 通用对话
    if (pathname === '/api/chat' && req.method === 'POST') {
      const params = await parseBody(req);
      const result = await aiAgent.chatWithAmp(params.message || 'Hello', params.agentType);
      res.writeHead(200);
      res.end(JSON.stringify(result));
      return;
    }

    // 文案生成
    if (pathname === '/api/agents/copywriter' && req.method === 'POST') {
      const params = await parseBody(req);
      const result = await aiAgent.generateCopy(
        params.topic || 'AI产品',
        params.platform || 'xiaohongshu'
      );
      res.writeHead(200);
      res.end(JSON.stringify(result));
      return;
    }

    // 静态文件
    if (pathname === '/' || pathname === '/index.html') {
      const filePath = path.join(__dirname, 'demo-gemini.html');
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        res.setHeader('Content-Type', 'text/html');
        res.writeHead(200);
        res.end(content);
      } catch (e) {
        res.writeHead(500);
        res.end('Demo not found');
      }
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
    
  } catch (error) {
    console.error('Error:', error);
    res.writeHead(500);
    res.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(PORT, () => {
  console.log('🚀 Hey Amp API Server - Final Version');
  console.log(`📡 Endpoint: http://localhost:${PORT}`);
  console.log(`🌐 Demo: http://localhost:${PORT}/`);
  console.log('');
  console.log('Environment:');
  console.log(`  GEMINI_API_KEY: ${process.env.GEMINI_API_KEY ? '✅' : '❌'}`);
  console.log('');
  console.log('Features:');
  console.log('  ✅ Gemini AI (if key configured)');
  console.log('  ✅ Auto-fallback to simulation');
  console.log('  ✅ Error handling');
});
