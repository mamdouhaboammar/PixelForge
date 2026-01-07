#!/bin/bash

# PixelForge Studio - Cloud Run Deployment Script
# 
# Prerequisites:
# 1. Google Cloud SDK installed (gcloud)
# 2. Logged in: gcloud auth login
# 3. Project set: gcloud config set project YOUR_PROJECT_ID

set -e

PROJECT_ID=$(gcloud config get-value project)
REGION="me-central1"  # Middle East region for better latency
SERVICE_NAME="gemini-proxy"

echo "🚀 Deploying Gemini Proxy to Cloud Run..."
echo "   Project: $PROJECT_ID"
echo "   Region: $REGION"

# Check if secret exists, create if not
if ! gcloud secrets describe gemini-api-key --project=$PROJECT_ID &>/dev/null; then
    echo "📦 Creating secret 'gemini-api-key'..."
    echo "   Please enter your Gemini API key:"
    read -s API_KEY
    echo -n "$API_KEY" | gcloud secrets create gemini-api-key --data-file=- --project=$PROJECT_ID
    echo "   Secret created!"
else
    echo "✅ Secret 'gemini-api-key' already exists"
fi

# Grant Cloud Run access to secret
echo "🔐 Granting Cloud Run access to secret..."
gcloud secrets add-iam-policy-binding gemini-api-key \
    --member="serviceAccount:$PROJECT_ID@appspot.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor" \
    --project=$PROJECT_ID 2>/dev/null || true

# Deploy to Cloud Run
echo "🏗️  Building and deploying..."
cd "$(dirname "$0")"

gcloud run deploy $SERVICE_NAME \
    --source . \
    --region=$REGION \
    --platform=managed \
    --allow-unauthenticated \
    --set-secrets=GEMINI_API_KEY=gemini-api-key:latest \
    --memory=256Mi \
    --min-instances=0 \
    --max-instances=10 \
    --project=$PROJECT_ID

# Get the URL
URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📍 Proxy URL: $URL"
echo ""
echo "🔧 Update your .env.production with:"
echo "   VITE_GEMINI_PROXY_URL=$URL"
