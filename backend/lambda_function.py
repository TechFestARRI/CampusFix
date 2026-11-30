
import json
import uuid
import os
import boto3
from datetime import datetime, timezone
from botocore.exceptions import ClientError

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

ALLOWED_STATUSES = {
    "Received",
    "In Progress",
    "Resolved"
}

ADMIN_GROUP = "CampusFixAdmins"


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body, default=str)
    }


def get_timestamp():
    return datetime.now(timezone.utc).isoformat(
        timespec="seconds"
    ).replace("+00:00", "Z")


def is_admin(event):
    authorizer = (
        event.get("requestContext", {})
        .get("authorizer", {})
    )

    # HTTP API JWT authorizer
    claims = authorizer.get("jwt", {}).get("claims", {})

    # Fallback for other API Gateway event formats
    if not claims:
        claims = authorizer.get("claims", {})

    raw_groups = claims.get("cognito:groups", [])

    if isinstance(raw_groups, str):
        try:
            raw_groups = json.loads(raw_groups)
        except (json.JSONDecodeError, TypeError):
            raw_groups = raw_groups.split(",")

    if not isinstance(raw_groups, list):
        raw_groups = []

    groups = [str(group).strip().strip('"') for group in raw_groups]

    print("ADMIN CHECK:", {
        "admin_group_expected": ADMIN_GROUP,
        "groups_received": groups,
        "is_admin": ADMIN_GROUP in groups
    })

    return ADMIN_GROUP in groups

def lambda_handler(event, context):

    try:
        method = (
            event.get("requestContext", {})
            .get("http", {})
            .get("method", "")
        )

        path = event.get("rawPath", "")

        # ------------------------------------------------
        # POST /issues - Create a new issue
        # ------------------------------------------------

        if method == "POST" and path == "/issues":

            body = json.loads(event.get("body") or "{}")

            if not isinstance(body, dict):
                return response(400, {
                    "error": "Invalid request body"
                })

            category = body.get("category")
            location = body.get("location")
            description = body.get("description")

            if category not in ALLOWED_CATEGORIES:
                return response(400, {
                    "error": "Invalid category"
                })

            if (
                not isinstance(location, str)
                or not location.strip()
                or len(location) > 150
            ):
                return response(400, {
                    "error": "Location must be 1-150 characters"
                })

            if (
                not isinstance(description, str)
                or not description.strip()
                or len(description) > 1000
            ):
                return response(400, {
                    "error": "Description must be 1-1000 characters"
                })

            issue_id = str(uuid.uuid4())
            timestamp = get_timestamp()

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

        # ------------------------------------------------
        # PATCH /issues/{issueId} - Update issue status
        # ADMIN ONLY
        # ------------------------------------------------

        if method == "PATCH" and path.startswith("/issues/"):

            # First verify admin group membership.
            if not is_admin(event):
                return response(403, {
                    "error": "Admin access required"
                })

            issue_id = path[len("/issues/"):]

            if not issue_id or "/" in issue_id:
                return response(400, {
                    "error": "Invalid issue ID"
                })

            body = json.loads(event.get("body") or "{}")

            if not isinstance(body, dict):
                return response(400, {
                    "error": "Invalid request body"
                })

            new_status = body.get("status")

            if new_status not in ALLOWED_STATUSES:
                return response(400, {
                    "error": (
                        "Status must be Received, "
                        "In Progress, or Resolved"
                    )
                })

            timestamp = get_timestamp()

            try:
                result = table.update_item(
                    Key={
                        "issueId": issue_id
                    },
                    UpdateExpression=(
                        "SET #status = :status, "
                        "updatedAt = :updatedAt"
                    ),
                    ConditionExpression="attribute_exists(issueId)",
                    ExpressionAttributeNames={
                        "#status": "status"
                    },
                    ExpressionAttributeValues={
                        ":status": new_status,
                        ":updatedAt": timestamp
                    },
                    ReturnValues="ALL_NEW"
                )

                return response(200, {
                    "message": "Issue status updated successfully",
                    "issue": result["Attributes"]
                })

            except ClientError as error:

                error_code = error.response["Error"]["Code"]

                if error_code == "ConditionalCheckFailedException":
                    return response(404, {
                        "error": "Issue not found"
                    })

                raise

        # ------------------------------------------------
        # GET /issues/{issueId} - Track an issue
        # ------------------------------------------------

        if method == "GET" and path.startswith("/issues/"):

            issue_id = path[len("/issues/"):]

            if not issue_id or "/" in issue_id:
                return response(400, {
                    "error": "Invalid issue ID"
                })

            result = table.get_item(
                Key={
                    "issueId": issue_id
                }
            )

            issue = result.get("Item")

            if not issue:
                return response(404, {
                    "error": "Issue not found"
                })

            return response(200, issue)

        # ------------------------------------------------
        # GET /issues - Admin dashboard data
        # ------------------------------------------------

        if method == "GET" and path == "/issues":

            issues = []
            scan_kwargs = {}

            while True:

                result = table.scan(**scan_kwargs)

                issues.extend(
                    result.get("Items", [])
                )

                last_key = result.get("LastEvaluatedKey")

                if not last_key:
                    break

                scan_kwargs["ExclusiveStartKey"] = last_key

            issues.sort(
                key=lambda x: x.get("createdAt", ""),
                reverse=True
            )

            counts = {
                "Received": sum(
                    1 for x in issues
                    if x.get("status") == "Received"
                ),
                "In Progress": sum(
                    1 for x in issues
                    if x.get("status") == "In Progress"
                ),
                "Resolved": sum(
                    1 for x in issues
                    if x.get("status") == "Resolved"
                )
            }

            return response(200, {
                "totalReports": len(issues),
                "counts": counts,
                "issues": issues[:100]
            })

        # ------------------------------------------------
        # Unknown route
        # ------------------------------------------------

        return response(404, {
            "error": "Route not found"
        })

    except json.JSONDecodeError:

        return response(400, {
            "error": "Invalid JSON"
        })

    except Exception as error:

        print(
            f"Unexpected backend error: {str(error)}"
        )

        return response(500, {
            "error": "Internal server error"
        })
