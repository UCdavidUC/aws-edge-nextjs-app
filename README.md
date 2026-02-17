# Next.js AWS Edge Application

A Next.js application deployed to AWS using CloudFront, S3, and Lambda@Edge for global content delivery and edge computing.

## Prerequisites

- Node.js 20.x or later
- npm or yarn
- AWS CLI (for deployment)
- AWS account with appropriate permissions

## Running Locally

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

The application will hot-reload as you make changes to the code.

## Building for Production

Build the static export:
```bash
npm run build
```

This generates an optimized production build in the `out/` directory.

## Deploying to AWS

### Initial Setup

1. Install and configure AWS CLI:
```bash
# Install AWS CLI (if not already installed)
# macOS: brew install awscli
# Or follow: https://aws.amazon.com/cli/

# Configure credentials
aws configure
```

2. Make the deployment script executable:
```bash
chmod +x deploy.sh
```

### Deploy

Run the deployment script:
```bash
./deploy.sh [stack-name]
```

If no stack name is provided, it defaults to `nextjs-edge-app`.

Example with custom stack name:
```bash
./deploy.sh my-nextjs-app
```

### What the Deployment Does

The deployment script will:
1. Validate the CloudFormation template
2. Create or update the CloudFormation stack
3. Build the Next.js application
4. Upload static files to S3
5. Invalidate the CloudFront cache
6. Display the application URL

### Infrastructure Components

- **S3 Bucket**: Stores static assets (HTML, CSS, JS, images)
- **CloudFront Distribution**: Global CDN for fast content delivery
- **Lambda@Edge Functions**: 
  - Origin Request: Handles API endpoints at the edge
  - Origin Response: Adds security headers to all responses
- **CloudFront OAI**: Secures S3 bucket access

### Deployment Time

- Initial deployment: 10-15 minutes (CloudFront distribution creation)
- Updates: 2-5 minutes
- CloudFront propagation: 5-10 minutes after deployment

## Project Structure

```
.
├── app/                    # Next.js app directory
│   ├── contact/           # Contact page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── infrastructure/        # AWS infrastructure
│   └── cloudformation.yaml # CloudFormation template
├── lambda/                # Lambda@Edge functions (reference)
│   ├── edge-data.js
│   └── edge-response.js
├── deploy.sh              # Deployment script
├── next.config.js         # Next.js configuration
└── package.json           # Dependencies and scripts

```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server locally
- `npm run export` - Build and export static files

## Environment Variables

Create a `.env.local` file for local environment variables (not committed to git):

```env
# Add your environment variables here
```

## Troubleshooting

### Deployment fails with "AWS CLI not installed"
Install AWS CLI following the [official guide](https://aws.amazon.com/cli/)

### Deployment fails with credentials error
Run `aws configure` and enter your AWS access key, secret key, and default region

### CloudFront shows old content
The deployment script invalidates the cache, but propagation takes 5-10 minutes. You can manually invalidate:
```bash
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

### Lambda@Edge errors
Lambda@Edge functions must be in `us-east-1` region. The deployment script handles this automatically.

## Security Features

- HTTPS enforced via CloudFront
- S3 bucket not publicly accessible (CloudFront OAI only)
- Security headers added via Lambda@Edge:
  - Strict-Transport-Security
  - X-Content-Type-Options
  - X-Frame-Options
- Encrypted S3 storage (AES256)

## Cost Considerations

AWS services used (approximate costs):
- S3: ~$0.023/GB storage + data transfer
- CloudFront: Free tier includes 1TB data transfer/month
- Lambda@Edge: Free tier includes 1M requests/month
- CloudFormation: No additional charge

## License

Private
