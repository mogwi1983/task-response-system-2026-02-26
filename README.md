# task-response-system-2026-02-26

In-task response system with pull-to-chat functionality for James's task management dashboard.

## Features

- **Task Completion Control**: Only James can mark tasks as completed. Samantha never completes tasks.
- **Help Requests**: James can request help via the "Request help" button. Samantha gets notified via Telegram.
- **In-Task Responses**: Samantha responds with up to 350 characters. Response appears with "📨 Response" badge.
- **Pull to Chat**: "💬 Discuss" button sends the task context to James via Telegram for follow-up conversation.

## Setup

### 1. Database (PostgreSQL)

```bash
# Create database and set DATABASE_URL
export DATABASE_URL=postgresql://user:password@localhost:5432/taskdb
```

### 2. Run Migration

```bash
cd dashboard
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
npm run db:migrate
```

### 3. Telegram

Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in `.env.local` for:
- Help request notifications to Samantha
- "Response added" notifications to James
- "Discuss" button messages to James

### 4. Run Dashboard

```bash
npm run dev
```

## API Endpoints

### Tasks
- `GET /api/tasks?archived=false` - List tasks
- `POST /api/tasks` - Create task
- `PATCH /api/tasks` - Update task (completion, help request, archive)

### Task Response (Samantha)
- `POST /api/tasks/response` - Submit response `{ taskId, samantha_response }`
- `PATCH /api/tasks/response` - Pull to chat `{ taskId }`

## Samantha Workflow

1. Receives help request notification via Telegram
2. Researches and formulates answer (max 350 chars)
3. Submits via API: `POST /api/tasks/response` with `taskId` and `samantha_response`
4. James sees response in dashboard
5. James clicks "💬 Discuss" for follow-up in Telegram

## Scripts

- `npm run db:migrate` - Run database migration
- `node scripts/samantha-submit-response.js <taskId> "<response>"` - Submit response (Samantha)
