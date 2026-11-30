# CampusFix — Idea Brief

**Hackathon:** Techfest Campus to Cloud Hackathon  
**Track / Role Deliverable:** Person B (Frontend, Docs & Demo)  
**Target Stack:** AWS Amplify Hosting → Amazon API Gateway (HTTP API) → AWS Lambda → Amazon DynamoDB

---

## 1. Problem Statement

Across Indian college campuses and hostels, everyday infrastructure issues—such as a non-working ceiling fan in a lecture hall, a leaking corridor drinking-water tap, a loose classroom projector port, or a dead Wi-Fi access point—are commonly reported through informal channels:

1. **Fragmented chat threads:** Students post complaints in class or hostel WhatsApp groups, where messages quickly scroll out of view with no ticket number or acknowledgement.
2. **Paper registers and verbal handoffs:** Hostel or department maintenance logs sit at physical desks, giving students no visibility into whether an issue was assigned or resolved.
3. **Privacy friction:** Informal reporting often exposes student phone numbers or personal details, discouraging quick reporting of shared campus faults.

Because there is no single tracking identifier or shared status queue, students repeatedly ask staff for updates and facilities teams deal with duplicate complaints for the same room.

---

## 2. Target Users

| User Group | Primary Need | How CampusFix Serves Them |
| :--- | :--- | :--- |
| **Students** | Report a campus fault quickly without sharing personal phone numbers, and verify whether it is being fixed. | Structured Report Issue form returning an instant UUID v4 tracking ID with one-click **Copy ID** and a public Track Issue lookup. |
| **Campus Facilities Staff** | View incoming reports organized by category and exact block/room location instead of scattered chats. | Shared queue displaying `category`, `location`, `description`, `status`, and UTC timestamps. |
| **Campus Administrators** | Monitor campus-wide resolution backlog across hostels and academic blocks. | Summary counts (**Total Reports**, **Received**, **In Progress**, **Resolved**) and filterable recent issues list. |

---

## 3. Solution Workflow & Architecture

CampusFix focuses on a reliable, minimal end-to-end loop:

`Submit Issue → Store in DynamoDB → Track by UUID → View Shared Dashboard`

1. **Report Issue (`POST /issues`):** A student selects a category (`Electrical`, `Water`, `Cleanliness`, `Classroom`, `Network`, `Other`), enters the building/location (e.g., `Block A - Room 204`), and writes a short description. No phone numbers or sensitive personal fields are collected.
2. **Serverless Validation & Persistence:** Amazon API Gateway (HTTP API) invokes AWS Lambda, which validates inputs, generates a UUID v4 `issueId` and UTC timestamps (`createdAt`, `updatedAt`), sets initial status to `"Received"`, and writes the record to Amazon DynamoDB.
3. **Track by ID (`GET /issues/{issueId}`):** Anyone holding the tracking ID can inspect current status (`Received`, `In Progress`, `Resolved`) and last-updated time, with a clean `"Issue not found"` response for invalid IDs.
4. **Admin Dashboard (`GET /issues`):** Displays live counts and recent records. In the public hackathon prototype, the dashboard is read-only; live status updates (`PATCH /issues/{issueId}`) are designed to require **Amazon Cognito + API Gateway JWT authorization** in the campus pilot so no unauthenticated write endpoints are ever exposed.

---

## 4. Evidence-Based Impact Hypothesis

CampusFix does **not** claim unmeasured survey statistics or fabricated time-saving percentages prior to deployment. Instead, its impact hypothesis rests on verifiable workflow improvements testable during a single-block campus pilot:

- **Eliminating unacknowledged reports:** Every valid submission produces a persistent `issueId` in DynamoDB, replacing "did anyone read my message?" uncertainty with immediate confirmation.
- **Reducing duplicate reporting:** A shared status queue and room-level location field make open faults visible before multiple students log the same broken fixture.
- **Zero-PII student adoption:** Removing phone-number requirements lowers hesitation for routine reporting while keeping issue records clean and safe to display in a shared operational queue.
- **Pilot measurement plan:** During a campus trial (e.g., one academic block and one hostel wing), administrators can directly measure total logged tickets, duplicate rate per room, and time from `createdAt` to `Resolved` using real DynamoDB timestamps.
