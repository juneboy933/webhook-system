## Webhook Notification System (BullMQ + Redis + MongoDB)

A backend Webhook Notification System built with Node.js, BullMQ, Redis, and MongoDB, designed to receive events asynchronously, ensure idempotent processing, and maintain event logs.

This system uses queue-based processing to handle high loads, retries, and failures efficiently while providing a robust API for third-party integrations.

**Features**

> Asynchronous event processing using BullMQ queues

> Idempotency via idempotency-key header to prevent duplicate processing

> Retries and backoff with maximum attempts tracking

> Event logging to monitor successes and failures

> Status tracking: received → processing → processed | failed

> Provider-agnostic design (can integrate with other systems like SMS, Email, etc.)

**Tech Stack**

Node.js (ES Modules)

Express

MongoDB + Mongoose

BullMQ

Redis (Redis Cloud / Local)

## System Architecture
**Components**

**API Server**

Receives webhook events via POST requests

Persists events in events and webhookEvents collections

Enqueues jobs into the processEvents BullMQ queue

**Redis**

Message broker for BullMQ

Handles job retries, backoff, and concurrency

**Worker**

Picks jobs from the queue

Atomically locks events (status: received → processing)

Processes the event and updates status (processed / failed)

Logs results in eventLogs

**Event Logs**

Tracks attempt number, status, latency, and errors

Helps monitor system health and failures

**Idempotency**

Each request must include idempotency-key in headers

Prevents duplicate event creation and processing

## API Usage
**Endpoint**
POST /api/v1/webhook

**Request Headers**
Header	Required	Description
Content-Type	Yes	application/json
idempotency-key	Yes	Unique key to prevent duplicate events

**Request Body**
{
  "eventType": "user_signup",
  "source": "webapp",
  "payload": {
    "userId": "12345",
    "email": "user@example.com"
  }
}

**Successful Response (New Event)**
{
  "success": true,
  "message": "Webhook event received successfully",
  "data": {
    "id": "63f2c8e4b1f8a2d1f4b5d6c7",
    "status": "received"
  }
}

**Successful Response (Duplicate Event)**
{
  "success": true,
  "message": "Webhook event already received",
  "data": {
    "id": "63f2c8e4b1f8a2d1f4b5d6c7",
    "status": "processing"
  }
}

**Validation Error**
{
  "success": false,
  "message": "Missing fields required!"
}

**Missing Idempotency Key**
{
  "success": false,
  "message": "Idempotency-key header is required!"
}

**Event Lifecycle**

Event is received and stored in MongoDB

Job is enqueued in BullMQ queue

Worker picks job → status set to processing

Worker processes job → success → status processed

If job fails → retries are attempted → if max attempts exceeded → status failed

All attempts are recorded in eventLogs

## Environment Variables
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/webhooks
REDIS_URL=redis://:<password>@hostname:6379

## Running the Project

**Install dependencies:**

npm install


**Start API server:**

npm run dev


**Start worker (separate terminal):**

node src/api/worker/webhookWorker.js

## Future Improvements

Add dead-letter queue for permanently failed jobs

Add cron-based recovery for stuck events

Integrate additional notification providers (SMS, Email, Push)

Add health checks for API and workers

Dashboard for real-time job monitoring

**Author**

Brian Oduor
Backend Engineer | Webhook System Architecture
