#!/bin/bash
#
# Deploy Hey Amp to Render.com (Easier alternative to GCP)
# https://render.com
#

set -e

echo "🚀 Hey Amp - Render.com Deployment"
echo "═══════════════════════════════════════════════════════════════"
echo ""

GEMINI_API_KEY="$1"

if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ Error: Gemini API Key is required"
    echo "Usage: ./deploy-render.sh YOUR_GEMINI_API_KEY"
    exit 1
fi

echo "📋 This script prepares deployment files for Render.com"
echo ""
echo "Render.com offers:"
echo "   ✅ Free tier (Web Services)"
echo "   ✅ Automatic HTTPS"
echo "   ✅ Git-based deployment"
echo "   ✅ Simple configuration"
echo ""

# Create render.yaml
cat > render.yaml << EOF
services:
  # Backend API Service
  - type: web
    name: hey-amp-api
    runtime: node
    buildCommand: npm install
    startCommand: node final-api-server.js
    envVars:
      - key: GEMINI_API_KEY
        value: $GEMINI_API_KEY
      - key: PORT
        value: 10000
    plan: free

  # Frontend Static Site
  - type: web
    name: hey-amp-web
    runtime: static
    buildCommand: echo "Building frontend..."
    staticPublishPath: .
    envVars:
      - key: API_URL
        value: https://hey-amp-api.onrender.com
    plan: free
EOF

echo "✅ Created render.yaml"

# Create package.json if not exists
if [ ! -f "package.json" ]; then
cat > package.json << 'EOF'
{
  "name": "hey-amp-api",
  "version": "1.0.0",
  "description": "Hey Amp AI Assistant API",
  "main": "final-api-server.js",
  "scripts": {
    "start": "node final-api-server.js",
    "test": "echo 'Tests not configured'"
  },
  "dependencies": {},
  "engines": {
    "node": ">=18.0.0"
  }
}
EOF
    echo "✅ Created package.json"
fi

# Update frontend to use environment-based API URL
cat > index-render.html << EOF
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Hey Amp</title>
    <meta http-equiv="refresh" content="0;url=index.html">
</head>
<body>
    <p>Redirecting...</p>
</body>
</html>
EOF

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "📋 Render.com Deployment Steps"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "1️⃣  Create Render.com account:"
echo "   https://dashboard.render.com/register"
echo ""
echo "2️⃣  Push code to GitHub:"
echo "   git init"
echo "   git add ."
echo "   git commit -m 'Initial commit'"
echo "   git remote add origin https://github.com/YOUR_USERNAME/hey-amp.git"
echo "   git push -u origin main"
echo ""
echo "3️⃣  Deploy Backend:"
echo "   a. Go to Render Dashboard → New → Web Service"
echo "   b. Connect your GitHub repo"
echo "   c. Name: hey-amp-api"
echo "   d. Runtime: Node"
echo "   e. Build Command: npm install"
echo "   f. Start Command: node final-api-server.js"
echo "   g. Add Environment Variable:"
echo "      GEMINI_API_KEY=$GEMINI_API_KEY"
echo "   h. Click 'Create Web Service'"
echo ""
echo "4️⃣  Deploy Frontend:"
echo "   a. New → Static Site"
echo "   b. Connect same repo"
echo "   c. Name: hey-amp-web"
echo "   d. Build Command: (leave empty)"
echo "   e. Publish Directory: ."
echo "   f. Click 'Create Static Site'"
echo ""
echo "5️⃣  Update Frontend API URL:"
echo "   Edit index.html, change API_BASE to your backend URL:"
echo "   const API_BASE = 'https://hey-amp-api.onrender.com';"
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "✅ Deployment Files Created"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "Created files:"
echo "   📄 render.yaml       - Render deployment config"
echo "   📄 package.json      - Node.js dependencies"
echo ""
echo "🌐 After deployment, your URLs will be:"
echo "   Frontend: https://hey-amp-web.onrender.com"
echo "   Backend:  https://hey-amp-api.onrender.com"
echo ""
echo "💰 Cost: FREE (Render free tier)"
echo ""
echo "═══════════════════════════════════════════════════════════════"
