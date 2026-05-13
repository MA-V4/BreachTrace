# Breach Trace Security Suite

A portfolio-grade cybersecurity platform for breach exposure, password risk, and phishing analysis.

## Features

- Breach exposure lookup using a mock breach intelligence index
- Explainable risk scoring engine
- Password exposure check using SHA-1 k-anonymity style range lookup against Pwned Passwords
- Phishing text analysis for urgency, impersonation, suspicious URLs, and scam payment signals
- Cybersecurity dashboard with charts
- AWS Free Tier friendly architecture plan

## Demo inputs

Use this email to trigger a high-risk breach result:

```txt
demo@scamlens.dev
```

Use this message for phishing analysis:

```txt
Urgent: your PayPal account will be suspended. Verify your account now at http://bit.ly/fake-login
```

## Local setup

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Project structure

```txt
app/                  Next.js pages and API routes
components/           Reusable UI components
data/                 Mock breach intelligence dataset
lib/                  Risk, password, and phishing engines
types/                Shared TypeScript types
```

## Current API routes

```txt
POST /api/check-breach
POST /api/check-password
POST /api/phishing
```

## AWS target architecture

```txt
Next.js Frontend
      |
      v
API Gateway
      |
      v
Lambda Functions
      |
      +--> DynamoDB: scans, users, threat feeds
      +--> S3: uploaded reports/files
      +--> Cognito: authentication
      +--> EventBridge: scheduled threat-feed ingestion
      +--> CloudWatch: logs and metrics
```

## AWS Free Tier notes

Avoid always-on or expensive services at first:

- No EC2
- No RDS
- No NAT Gateway
- No OpenSearch
- No SageMaker
- No EKS

Use serverless services first:

- Lambda
- API Gateway HTTP API
- DynamoDB
- S3
- Cognito
- EventBridge
- CloudWatch with controlled retention

## Roadmap

### Phase 1
Local Next.js application with breach, password, and phishing analysis.

### Phase 2
Split API logic into AWS Lambda functions and deploy using CloudShell CLI.

### Phase 3
Add DynamoDB persistence for saved scan history.

### Phase 4
Add Cognito authentication.

### Phase 5
Add S3 report exports and uploaded evidence analysis.

### Phase 6
Add EventBridge scheduled threat-feed ingestion.

### Phase 7
Add Terraform or AWS SAM infrastructure-as-code.
