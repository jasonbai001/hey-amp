/**
 * Google Gemini Agent - Simplified Version
 */

const https = require('https');

class GeminiAgent {
  constructor(apiKey) {
    this.apiKey = apiKey || process.env.GEMINI_API_KEY;
    this.baseURL = 'generativelanguage.googleapis.com';
    this.model = 'gemini-2.5-flash';
  }

  async generateContent(prompt) {
    return new Promise((resolve, reject) => {
      const path = `/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
      
      const payload = {
        contents: [{
          parts: [{ text: prompt }]
        }]
      };
      
      const data = JSON.stringify(payload);

      const options = {
        hostname: this.baseURL,
        path: path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (parsed.error) reject(new Error(parsed.error.message));
            else resolve(parsed);
          } catch (e) {
            reject(new Error('Parse error: ' + e.message));
          }
        });
      });

      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  async chatWithAmp(userMessage) {
    const prompt = "You are Hey Amp, a humorous AI assistant like Jarvis. Be friendly, witty, and helpful. Use emojis.\n\nUser: " + userMessage + "\n\nHey Amp:";
    
    const response = await this.generateContent(prompt);
    return {
      content: response.candidates[0].content.parts[0].text,
      model: this.model
    };
  }

  async checkStatus() {
    try {
      await this.generateContent("Hi");
      return { status: 'ok', model: this.model };
    } catch (e) {
      return { status: 'error', message: e.message };
    }
  }
}

module.exports = GeminiAgent;

// Test
if (require.main === module) {
  const agent = new GeminiAgent();
  
  console.log('Testing Gemini Agent...\n');
  
  agent.checkStatus().then(status => {
    console.log('Status:', status);
    if (status.status === 'ok') {
      console.log('\nTesting chat...');
      return agent.chatWithAmp('Hello, who are you?');
    }
  }).then(result => {
    if (result) {
      console.log('\n✅ Response:');
      console.log(result.content);
    }
  }).catch(err => {
    console.error('❌ Error:', err.message);
  });
}
