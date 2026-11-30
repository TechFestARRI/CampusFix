
import json
import uuid
import os
import boto3
from datetime import datetime, timezone
from decimal import Decimal

# DynamoDB configuration
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(
    os.environ.get("TABLE_NAME", "CampusFixIssues")
)

ALLOWED_CATEGORIES = {
    "Electrical",
    "Water",
    "Cleanliness",
    "Classroom",
    "Network",
    "Other"
}


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body, default=str)
    }


def lambda_handler(event, context):

    try:
        method = event.get("requestContext", {}).get(
            "http", {}
        ).get("method", "")

        path = event.get("rawPath", "")

        # POST /issues - Create an issue
        if method == "POST" and path == "/issues":

            body = json.loads(event.get("body") or "{}")

            category = body.get("category")
            location = body.get("location")
            description = body.get("description")

            if category not in ALLOWED_CATEGORIES:
                return response(400, {
                    "error": "Invalid category"
                })

            if not isinstance(location, str) or not location.strip() or len(location) > 150:
                return response(400, {
                    "error": "Location must be 1-150 characters"
                })

            if not isinstance(description, str) or not description.strip() or len(description) > 1000:
                return response(400, {
                    "error": "Description must be 1-1000 characters"
                })

            issue_id = str(uuid.uuid4())
            timestamp = datetime.now(
                timezone.utc
            ).isoformat(timespec="seconds").replace("+00:00", "Z")

            issue = {
                "issueId": issue_id,
                "category": category,
                "location": location.strip(),
                "description": description.strip(),
                "status": "Received",
                "createdAt": timestamp,
                "updatedAt": timestamp
            }

            table.put_item(Item=issue)

            return response(201, {
                "message": "Issue created successfully",
                "issueId": issue_id,
                "issue": issue
            })

        # GET /issues/{issueId} - Track an issue
        if method == "GET" and path.startswith("/issues/"):

            issue_id = path.split("/")[-1]

            if not issue_id:
                return response(400, {
                    "error": "Missing issue ID"
                })

            result = table.get_item(
                Key={"issueId": issue_id}
            )

            issue = result.get("Item")

            if not issue:
                return response(404, {
                    "error": "Issue not found"
                })

            return response(200, issue)

        # GET /issues - Dashboard
        if method == "GET" and path == "/issues":

            issues = []
            scan_kwargs = {}

            while True:
                result = table.scan(**scan_kwargs)
                issues.extend(result.get("Items", []))

                last_key = result.get("LastEvaluatedKey")
                if not last_key:
                    break

                scan_kwargs["ExclusiveStartKey"] = last_key

            issues.sort(
                key=lambda x: x.get("createdAt", ""),
                reverse=True
            )

            total = len(issues)

            counts = {
                "Received": sum(
                    1 for x in issues if x["status"] == "Received"
                ),
                "In Progress": sum(
                    1 for x in issues if x["status"] == "In Progress"
                ),
                "Resolved": sum(
                    1 for x in issues if x["status"] == "Resolved"
                )
            }

            return response(200, {
                "totalReports": total,
                "counts": counts,
                "issues": issues[:100]
            })

        return response(404, {
            "error": "Route not found"
        })

    except json.JSONDecodeError:
        return response(400, {
            "error": "Invalid JSON"
        })

    except Exception:
        print("Unexpected backend error")
        return response(500, {
            "error": "Internal server error"
        })
