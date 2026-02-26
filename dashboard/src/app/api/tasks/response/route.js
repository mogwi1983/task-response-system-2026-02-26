/**
 * Task Response API
 * POST: Samantha submits response (max 350 chars)
 * PATCH: Update response_pulled_to_chat when James clicks "Discuss"
 */
import { query } from '@/lib/db';
import { sendTelegramMessage, formatTaskDiscussionMessage } from '@/lib/telegram';

const RESPONSE_CHAR_LIMIT = 350;

export async function POST(request) {
  try {
    const body = await request.json();
    const { taskId, samantha_response } = body;

    if (!taskId) {
      return Response.json({ error: 'Task ID is required' }, { status: 400 });
    }
    if (!samantha_response?.trim()) {
      return Response.json({ error: 'Response text is required' }, { status: 400 });
    }

    // Enforce 350 character limit
    const truncatedResponse = samantha_response.trim().substring(0, RESPONSE_CHAR_LIMIT);

    const result = await query(
      `UPDATE tasks
       SET samantha_response = $1, response_at = NOW(), response_pulled_to_chat = false, updated_at = NOW()
       WHERE id = $2
       RETURNING id, title, help_note, samantha_response, response_at, response_pulled_to_chat`,
      [truncatedResponse, taskId]
    );

    if (result.rows.length === 0) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    const task = result.rows[0];

    // Notify James that response was added
    await sendTelegramMessage(
      `✅ Response added to task\n\nTask: "${task.title}"\n\nSamantha's response is now visible in the dashboard.`
    );

    return Response.json({ task });
  } catch (err) {
    console.error('POST /api/tasks/response error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { taskId } = body;

    if (!taskId) {
      return Response.json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Get full task for Telegram message
    const taskResult = await query(
      `SELECT id, title, help_note, samantha_response, response_pulled_to_chat
       FROM tasks WHERE id = $1`,
      [taskId]
    );

    if (taskResult.rows.length === 0) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    const task = taskResult.rows[0];

    if (task.response_pulled_to_chat) {
      return Response.json({ task: { ...task, response_pulled_to_chat: true } });
    }

    // Send Telegram message to James
    const message = formatTaskDiscussionMessage(task);
    const telegramResult = await sendTelegramMessage(message);

    if (!telegramResult.ok) {
      return Response.json(
        { error: 'Failed to send Telegram message', details: telegramResult.error },
        { status: 502 }
      );
    }

    // Update response_pulled_to_chat
    const updateResult = await query(
      `UPDATE tasks
       SET response_pulled_to_chat = true, updated_at = NOW()
       WHERE id = $1
       RETURNING id, title, help_note, samantha_response, response_at, response_pulled_to_chat`,
      [taskId]
    );

    return Response.json({ task: updateResult.rows[0] });
  } catch (err) {
    console.error('PATCH /api/tasks/response error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
