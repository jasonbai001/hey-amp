# Hey Amp - GCP Deployment Guide

## 🚀 部署架构

```
┌─────────────────────────────────────────────────────────┐
│                      GCP Project                         │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐ │
│  │ Cloud Run   │    │ Cloud Run   │    │ Cloud       │ │
│  │ (Frontend)  │    │ (Backend)   │    │ Storage     │ │
│  │ Port: 8080  │    │ Port: 8080  │    │ (Static)    │ │
│  └─────────────┘    └─────────────┘    └─────────────┘ │
│         ↑                   ↑                          │
│    hey-amp-web        hey-amp-api                      │
│    (Next.js)          (Node.js)                        │
└─────────────────────────────────────────────────────────┘
```

## 📋 前置要求

1. **GCP 账号** - https://console.cloud.google.com/
2. **gcloud CLI** - 已安装并认证
3. **Docker** - 用于构建容器
4. **Git** - 用于版本控制

## 🔧 步骤 1: 创建 GCP 项目

```bash
# 登录 GCP
gcloud auth login

# 创建项目
gcloud projects create hey-amp-prod --name="Hey Amp Production"

# 设置项目
gcloud config set project hey-amp-prod

# 启用必要 API
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

## 📦 步骤 2: 准备后端 (Cloud Run)

### 2.1 创建 Dockerfile

```dockerfile
# hey-amp-app/Dockerfile
FROM node:18-alpine

WORKDIR /app

# 复制依赖文件
COPY package*.json ./
RUN npm install --production

# 复制代码
COPY . .

# 暴露端口
EXPOSE 8080

# 启动命令
CMD ["node", "final-api-server.js"]
```

### 2.2 创建 cloudbuild.yaml

```yaml
# hey-amp-app/cloudbuild.yaml
steps:
  # 构建容器
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'gcr.io/$PROJECT_ID/hey-amp-api:$SHORT_SHA'
      - '-t'
      - 'gcr.io/$PROJECT_ID/hey-amp-api:latest'
      - '.'
  
  # 推送到 Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/hey-amp-api:$SHORT_SHA'
  
  # 部署到 Cloud Run
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'hey-amp-api'
      - '--image'
      - 'gcr.io/$PROJECT_ID/hey-amp-api:$SHORT_SHA'
      - '--platform'
      - 'managed'
      - '--region'
      - 'us-central1'
      - '--allow-unauthenticated'
      - '--set-env-vars'
      - 'GEMINI_API_KEY=${_GEMINI_API_KEY}'
      - '--memory'
      - '512Mi'
      - '--cpu'
      - '1'
      - '--concurrency'
      - '80'
      - '--max-instances'
      - '10'

images:
  - 'gcr.io/$PROJECT_ID/hey-amp-api:$SHORT_SHA'
  - 'gcr.io/$PROJECT_ID/hey-amp-api:latest'

substitutions:
  _GEMINI_API_KEY: ''  # 部署时提供
```

## 🎨 步骤 3: 准备前端 (Cloud Storage + Cloud CDN)

### 3.1 创建 app.yaml

```yaml
# hey-amp-app/app.yaml
runtime: python39

handlers:
  - url: /(.*\.(js|css|svg|png|jpg|ico))$
    static_files: \1
    upload: .*\.(js|css|svg|png|jpg|ico)$
    secure: always

  - url: /.*
    static_files: index.html
    upload: index.html
    secure: always
```

### 3.2 部署脚本

```bash
#!/bin/bash
# deploy-frontend.sh

BUCKET_NAME="hey-amp-web-$(date +%s)"

# 创建存储桶
gsutil mb -l us-central1 gs://$BUCKET_NAME

# 设置公开访问
gsutil iam ch allUsers:objectViewer gs://$BUCKET_NAME

# 上传文件
gsutil -h "Cache-Control:public, max-age=3600" cp -r . gs://$BUCKET_NAME

# 配置为网站
gsutil web set -m index.html -e index.html gs://$BUCKET_NAME

echo "Frontend deployed to: https://storage.googleapis.com/$BUCKET_NAME/index.html"
```

## 🔐 步骤 4: 配置环境变量

```bash
# 设置 Gemini API Key
gcloud run services update hey-amp-api \
  --set-env-vars "GEMINI_API_KEY=your-api-key" \
  --region us-central1

# 验证
gcloud run services describe hey-amp-api --region us-central1
```

## 🚀 步骤 5: 一键部署

### 创建部署脚本

```bash
#!/bin/bash
# deploy.sh - 一键部署

echo "🚀 Deploying Hey Amp to GCP..."

# 配置
PROJECT_ID="hey-amp-prod"
REGION="us-central1"
GEMINI_API_KEY="$1"

if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ Please provide GEMINI_API_KEY"
    echo "Usage: ./deploy.sh YOUR_GEMINI_API_KEY"
    exit 1
fi

# 设置项目
gcloud config set project $PROJECT_ID

# 部署后端
echo "📦 Deploying backend..."
gcloud builds submit \
    --config cloudbuild.yaml \
    --substitutions _GEMINI_API_KEY=$GEMINI_API_KEY

# 获取后端 URL
BACKEND_URL=$(gcloud run services describe hey-amp-api \
    --region $REGION \
    --format 'value(status.url)')

echo "✅ Backend deployed: $BACKEND_URL"

# 更新前端 API URL
echo "🎨 Updating frontend API URL..."
sed -i "s|const API_BASE = .*|const API_BASE = '$BACKEND_URL';|" index.html

# 部署前端
echo "🌐 Deploying frontend..."
./deploy-frontend.sh

echo ""
echo "🎉 Deployment complete!"
echo ""
```

## 📊 步骤 6: 监控和日志

```bash
# 查看日志
gcloud logging tail --service=hey-amp-api

# 查看指标
gcloud monitoring metrics list

# 查看流量
gcloud run services describe hey-amp-api --region=us-central1
```

## 💰 成本估算

| 服务 | 月费用估算 |
|------|-----------|
| Cloud Run (API) | $0-10 (按使用) |
| Cloud Storage | $0.10-1 |
| 网络流量 | $0-5 |
| **总计** | **$0-20/月** |

## 🔗 部署后访问

```
前端: https://storage.googleapis.com/[BUCKET]/index.html
API:  https://hey-amp-api-[HASH]-uc.a.run.app
```

## 🆘 故障排除

```bash
# 检查服务状态
gcloud run services list

# 查看日志
gcloud logging read "resource.type=cloud_run_revision" --limit=50

# 重新部署
gcloud run deploy hey-amp-api --image gcr.io/PROJECT/hey-amp-api:latest
```
