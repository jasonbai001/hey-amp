#!/bin/bash
#
# Manual GCP Deployment (without gcloud CLI)
# 使用 Docker 构建，然后提供手动部署步骤
#

set -e

echo "🚀 Hey Amp - Manual GCP Deployment"
echo "═══════════════════════════════════════════════════════════════"
echo ""

GEMINI_API_KEY="$1"

if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ Error: Gemini API Key is required"
    echo "Usage: ./deploy-manual.sh YOUR_GEMINI_API_KEY"
    exit 1
fi

echo "📦 Step 1: Building Docker image..."
docker build -t hey-amp-api:latest .

echo ""
echo "📋 Step 2: Saving Docker image..."
docker save hey-amp-api:latest > hey-amp-api.tar
echo "   ✅ Image saved: hey-amp-api.tar ($(du -h hey-amp-api.tar | cut -f1))"

echo ""
echo "📦 Step 3: Preparing frontend..."
# Create deployment package
mkdir -p deploy
cp index.html deploy/
cp -r src deploy/ 2>/dev/null || true

# Update API URL placeholder
cat > deploy/config.js << EOF
// GCP Deployment Configuration
window.API_BASE = 'https://hey-amp-api-[YOUR-PROJECT]-uc.a.run.app';
EOF

echo "   ✅ Frontend prepared in deploy/"

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "📋 Manual Deployment Steps"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "Since gcloud CLI is not installed, please follow these steps:"
echo ""
echo "1️⃣  Go to Google Cloud Console:"
echo "   https://console.cloud.google.com/"
echo ""
echo "2️⃣  Create a new project:"
echo "   - Click project selector → New Project"
echo "   - Name: hey-amp-prod"
echo ""
echo "3️⃣  Enable APIs:"
echo "   - Cloud Run API"
echo "   - Cloud Build API"
echo "   - Container Registry API"
echo ""
echo "4️⃣  Deploy Backend (Cloud Run):"
echo "   a. Go to Cloud Run → Create Service"
echo "   b. Select 'Deploy one revision from an existing container image'"
echo "   c. Upload the Docker image: hey-amp-api.tar"
echo "   d. Set environment variable:"
echo "      GEMINI_API_KEY=$GEMINI_API_KEY"
echo "   e. Memory: 512Mi, CPU: 1"
echo "   f. Allow unauthenticated invocations"
echo ""
echo "5️⃣  Deploy Frontend (Cloud Storage):"
echo "   a. Go to Cloud Storage → Create Bucket"
echo "   b. Name: hey-amp-web-[unique-id]"
echo "   c. Upload files from deploy/ folder"
echo "   d. Make bucket public"
echo "   e. Configure website: index.html as main page"
echo ""
echo "6️⃣  Update Frontend API URL:"
echo "   Edit deploy/index.html and replace:"
echo "   window.API_BASE = 'YOUR_CLOUD_RUN_URL';"
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "📦 Deployment Package Created"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "Files ready for deployment:"
echo "   📦 hey-amp-api.tar      - Docker image for backend"
echo "   📁 deploy/               - Frontend files"
echo ""
echo "💡 Alternative: Use Render.com (easier)"
echo "   ./deploy-render.sh $GEMINI_API_KEY"
echo ""
