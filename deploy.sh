#!/bin/bash

# Simple deployment script for Next.js AWS Edge Application
# Usage: ./deploy.sh [stack-name]

set -e

STACK_NAME="${1:-nextjs-edge-app}"
REGION="us-east-1"

echo "🚀 Deploying ${STACK_NAME} to ${REGION}"
echo ""

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not installed"
    exit 1
fi

# Check credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured. Run: aws configure"
    exit 1
fi

# Validate template
echo "📋 Validating CloudFormation template..."
aws cloudformation validate-template \
    --template-body file://infrastructure/cloudformation.yaml \
    --region ${REGION} > /dev/null
echo "✅ Template valid"
echo ""

# Check if stack exists
if aws cloudformation describe-stacks --stack-name ${STACK_NAME} --region ${REGION} &> /dev/null; then
    echo "🔄 Updating existing stack..."
    aws cloudformation update-stack \
        --stack-name ${STACK_NAME} \
        --template-body file://infrastructure/cloudformation.yaml \
        --capabilities CAPABILITY_IAM \
        --region ${REGION} || {
            if [[ $? -eq 254 ]]; then
                echo "ℹ️  No changes to deploy"
            else
                exit 1
            fi
        }
    
    if [[ $? -ne 254 ]]; then
        echo "⏳ Waiting for stack update..."
        aws cloudformation wait stack-update-complete \
            --stack-name ${STACK_NAME} \
            --region ${REGION}
        echo "✅ Stack updated"
    fi
else
    echo "🆕 Creating new stack..."
    aws cloudformation create-stack \
        --stack-name ${STACK_NAME} \
        --template-body file://infrastructure/cloudformation.yaml \
        --capabilities CAPABILITY_IAM \
        --region ${REGION}
    
    echo "⏳ Waiting for stack creation (this may take 5-10 minutes)..."
    aws cloudformation wait stack-create-complete \
        --stack-name ${STACK_NAME} \
        --region ${REGION}
    echo "✅ Stack created"
fi
echo ""

# Get outputs
echo "📊 Getting stack outputs..."
BUCKET_NAME=$(aws cloudformation describe-stacks \
    --stack-name ${STACK_NAME} \
    --region ${REGION} \
    --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' \
    --output text)

DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
    --stack-name ${STACK_NAME} \
    --region ${REGION} \
    --query 'Stacks[0].Outputs[?OutputKey==`DistributionId`].OutputValue' \
    --output text)

DISTRIBUTION_DOMAIN=$(aws cloudformation describe-stacks \
    --stack-name ${STACK_NAME} \
    --region ${REGION} \
    --query 'Stacks[0].Outputs[?OutputKey==`DistributionDomain`].OutputValue' \
    --output text)

# Build and deploy
echo "🔨 Building application..."
npm install --silent
npm run export
echo "✅ Build complete"
echo ""

echo "📤 Uploading to S3..."
aws s3 sync out/ s3://${BUCKET_NAME} --delete --quiet
echo "✅ Upload complete"
echo ""

echo "🔄 Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
    --distribution-id ${DISTRIBUTION_ID} \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text > /dev/null
echo "✅ Cache invalidation started"
echo ""

echo "✨ Deployment complete!"
echo ""
echo "📍 Application URL: https://${DISTRIBUTION_DOMAIN}"
echo "🪣 S3 Bucket: ${BUCKET_NAME}"
echo "🌐 Distribution ID: ${DISTRIBUTION_ID}"
echo ""
echo "⏱️  Note: CloudFront propagation may take 5-10 minutes"

