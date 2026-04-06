#!/bin/bash
#
# Deploy Hey Amp to Google Cloud Platform
#

set -e

echo "🚀 Hey Amp - GCP Deployment"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# Configuration
PROJECT_ID="${GCP_PROJECT_ID:-hey-amp-prod}"
REGION="${GCP_REGION:-us-central1}"
GEMINI_API_KEY="$1"

# Check prerequisites
if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ Error: Gemini API Key is required"
    echo ""
    echo "Usage:"
    echo "  ./deploy-gcp.sh YOUR_GEMINI_API_KEY"
    echo ""
    echo "Example:"
    echo "  ./deploy-gcp.sh AIzaSy..."
    exit 1
fi

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: gcloud CLI is not installed"
    echo "Please install: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if logged in
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q "@"; then
    echo "🔐 Please login to GCP..."
    gcloud auth login
fi

echo "📋 Configuration:"
echo "   Project ID: $PROJECT_ID"
echo "   Region: $REGION"
echo ""

# Step 1: Create project (if not exists)
echo "1️⃣  Setting up GCP project..."
if ! gcloud projects describe "$PROJECT_ID" &>/dev/null; then
    echo "   Creating project: $PROJECT_ID"
    gcloud projects create "$PROJECT_ID" --name="Hey Amp" --set-as-default
else
    echo "   Using existing project: $PROJECT_ID"
    gcloud config set project "$PROJECT_ID"
fi

# Step 2: Enable APIs
echo ""
echo "2️⃣  Enabling GCP APIs..."
gcloud services enable run.googleapis.com cloudbuild.googleapis.com containerregistry.googleapis.com --quiet

# Step 3: Deploy Backend
echo ""
echo "3️⃣  Deploying Backend to Cloud Run..."
gcloud builds submit \
    --config cloudbuild.yaml \
    --substitutions _GEMINI_API_KEY="$GEMINI_API_KEY"

# Get backend URL
BACKEND_URL=$(gcloud run services describe hey-amp-api \
    --region "$REGION" \
    --format 'value(status.url)' \
    --quiet)

echo ""
echo "   ✅ Backend deployed!"
echo "   URL: $BACKEND_URL"

# Step 4: Test backend
echo ""
echo "4️⃣  Testing backend..."
if curl -s "$BACKEND_URL/api/health" | grep -q '"status":"ok"'; then
    echo "   ✅ Backend is healthy"
else
    echo "   ⚠️  Backend health check failed"
fi

# Step 5: Deploy Frontend
echo ""
echo "5️⃣  Deploying Frontend to Cloud Storage..."

# Create unique bucket name
BUCKET_NAME="hey-amp-web-$(date +%s)"

# Create bucket
echo "   Creating bucket: $BUCKET_NAME"
gsutil mb -l "$REGION" -p "$PROJECT_ID" "gs://$BUCKET_NAME"

# Set CORS policy
cat > /tmp/cors.json << 'EOF'
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "OPTIONS"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
EOF
gsutil cors set /tmp/cors.json "gs://$BUCKET_NAME"

# Make bucket public
gsutil iam ch allUsers:objectViewer "gs://$BUCKET_NAME"

# Update API URL in frontend
echo "   Updating API URL in frontend..."
sed -i.bak "s|const API_BASE = .*|const API_BASE = '$BACKEND_URL';|" index.html

# Upload frontend files
echo "   Uploading frontend files..."
gsutil -h "Cache-Control:public, max-age=3600" cp index.html "gs://$BUCKET_NAME/"
gsutil -h "Cache-Control:public, max-age=86400" cp -r src "gs://$BUCKET_NAME/" 2>/dev/null || true

# Configure website
gsutil web set -m index.html -e index.html "gs://$BUCKET_NAME"

FRONTEND_URL="https://storage.googleapis.com/$BUCKET_NAME/index.html"

echo ""
echo "   ✅ Frontend deployed!"
echo "   URL: $FRONTEND_URL"

# Cleanup
mv index.html.bak index.html 2>/dev/null || true

# Step 6: Summary
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "🎉 Deployment Complete!"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "📱 Frontend (User Interface):"
echo "   $FRONTEND_URL"
echo ""
echo "⚙️  Backend (API):"
echo "   $BACKEND_URL"
echo "   Health: $BACKEND_URL/api/health"
echo ""
echo "🔧 Management:"
echo "   GCP Console: https://console.cloud.google.com/run?project=$PROJECT_ID"
echo ""
echo "💡 Next Steps:"
echo "   1. Visit the frontend URL to test"
echo "   2. Configure custom domain (optional)"
echo "   3. Set up monitoring and alerts"
echo ""
echo "═══════════════════════════════════════════════════════════════"
