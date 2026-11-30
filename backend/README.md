# CampusFix Backend

## Overview
CampusFix uses an AWS serverless backend to manage campus maintenance complaints. Students can submit issues, track them using unique IDs, and view issue statistics through a dashboard.

## Technology Stack
- Python 3.12
- AWS Lambda
- Amazon API Gateway (HTTP API)
- Amazon DynamoDB
- AWS IAM
- Amazon CloudWatch

## AWS Architecture
Frontend → API Gateway → AWS Lambda → DynamoDB

## Database
**Table:** `CampusFixIssues`

**Partition Key:** `issueId` (String)

### Issue Schema
```json
{
  "issueId": "uuid-v4",
  "category": "Electrical",
  "location": "Block A - Room 204",
  "description": "Ceiling fan not working",
  "status": "Received",
  "createdAt": "UTC timestamp",
  "updatedAt": "UTC timestamp"
}
```

## API Endpoints

Base URL:
https://jmvk86h1h6.execute-api.ap-southeast-2.amazonaws.com

| Method | Endpoint | Description |
|---|---|---|
| POST | /issues | Create an issue |
| GET | /issues/{issueId} | Track an issue |
| GET | /issues | Retrieve dashboard data |

### Allowed Categories
Electrical, Water, Cleanliness, Classroom, Network, Other.

### Initial Status
Received

## Deployment
The backend is deployed using AWS Lambda and exposed through API Gateway HTTP API in the Sydney region (`ap-southeast-2`).

## Environment Configuration
The Lambda function uses the `TABLE_NAME` environment variable, defaulting to `CampusFixIssues`.

No AWS credentials or secret keys should be committed to this repository.