# Stage 1

## Core actions
- List notifications for the logged-in student
- Filter notifications by type
- Mark a notification as read
- Stream or poll for real-time updates

## REST contract

### `GET /api/notifications`
Query params: `page`, `limit`, `notification_type`

Response:
```json
{
  "notifications": [
    {
      "ID": "uuid",
      "Type": "Placement",
      "Message": "Company hiring",
      "Timestamp": "2026-04-22 17:51:18",
      "isRead": false
    }
  ]
}
```

### `PATCH /api/notifications/:id/read`
Response:
```json
{ "message": "notification marked as read" }
```

### Real-time mechanism
Use WebSockets or Server-Sent Events for low-latency delivery; keep REST for history and pagination.

# Stage 2

## Storage choice
Use PostgreSQL because notifications are relational, queryable by student, and need reliable indexing, ordering, and transactional updates.

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  student_id BIGINT NOT NULL,
  notification_type VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## Scale concerns
- Large unread scans
- Sort cost on `created_at`
- Hot reads on every page load

## Mitigation
- Composite indexes
- Pagination
- Caching recent notification lists
- Event fanout for real-time delivery

# Stage 3

The original query is logically correct but slow:

```sql
SELECT *
FROM notifications
WHERE student_id = 1042 AND is_read = false
ORDER BY created_at ASC;
```

Problems:
- It returns every unread notification
- `SELECT *` fetches unnecessary columns
- Sorting becomes expensive without a supporting index

Recommended query:

```sql
SELECT id, notification_type, message, created_at
FROM notifications
WHERE student_id = 1042 AND is_read = false
ORDER BY created_at DESC
LIMIT 20;
```

Recommended index:

```sql
CREATE INDEX idx_notifications_student_unread_created
ON notifications(student_id, is_read, created_at DESC);
```

Adding indexes on every column is not effective because it increases write cost, storage, and planner complexity while many indexes will not match real access patterns.

To find students who received a Placement notification in the last 7 days:

```sql
SELECT DISTINCT student_id
FROM notifications
WHERE notification_type = 'Placement'
  AND created_at >= NOW() - INTERVAL '7 days';
```

# Stage 4

## Problem
Fetching notifications on every page load overloads the DB and repeats the same expensive reads.

## Strategy
- Cache recent notification pages per student
- Invalidate cache on new notification or read-status change
- Use WebSockets/SSE to push new items instead of constant polling
- Paginate older history

## Tradeoffs
- Cache improves latency but introduces invalidation complexity
- Push delivery improves freshness but adds connection management
- Pagination reduces payload size but requires UI state handling

# Stage 5

The synchronous loop is fragile because a single email failure can interrupt the batch and the whole operation takes too long.

## Better design
- Save the notification intent once
- Publish jobs to a queue
- Process email and in-app delivery independently
- Retry failures with exponential backoff
- Use idempotency keys to avoid duplicate sends

```text
notify_all
  -> create campaign record
  -> enqueue in-app jobs
  -> enqueue email jobs
workers
  -> retry transient failures
  -> persist delivery status
```

Saving to DB and sending email should not be a single blocking transaction. Persist the business event first, then fan out delivery asynchronously.

# Stage 6

## Priority rule
`Placement > Result > Event`, then newest first inside the same type.

## Efficient top-N strategy
- Keep a bounded top-10 structure in memory while processing streams
- For database retrieval, use an indexed query sorted by `priority_weight DESC, created_at DESC`
- For new incoming notifications, compare against the current tenth item and replace only when stronger

Example query:

```sql
SELECT id, notification_type, message, created_at
FROM notifications
WHERE student_id = $1
  AND is_read = false
ORDER BY
  CASE notification_type
    WHEN 'Placement' THEN 3
    WHEN 'Result' THEN 2
    ELSE 1
  END DESC,
  created_at DESC
LIMIT 10;
```

The implemented backend mirrors this rule in `notification_app_be/src/services/priority.js`.

