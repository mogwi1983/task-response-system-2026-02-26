/**
 * Tasks API - CRUD operations
 * Only James can mark tasks as completed (enforced in PATCH)
 */
import { query } from '@/lib/db';
import { sendTelegramMessage } from '@/lib/telegram';

const RESPONSE_CHAR_LIMIT = 350;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const archived = searchParams.get('archived') === 'true';

    const result = await query(
      `SELECT id, title, description, completed, completed_at, completed_by,
              created_at, updated_at, archived, help_note, needs_help,
              samantha_response, response_at, response_pulled_to_chat
       FROM tasks
       WHERE archived = $1
       ORDER BY created_at DESC`,
      [archived]
    );

    return Response.json({ tasks: result.rows });
  } catch (err) {
    console.error('GET /api/tasks error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description } = body;

    if (!title?.trim()) {
      return Response.json({ error: 'Title is required' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO tasks (title, description)
       VALUES ($1, $2)
       RETURNING id, title, description, completed, completed_at, completed_by,
                 created_at, updated_at, archived, help_note, needs_help,
                 samantha_response, response_at, response_pulled_to_chat`,
      [title.trim(), description?.trim() || null]
    );

    return Response.json({ task: result.rows[0] });
  } catch (err) {
    console.error('POST /api/tasks error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, completed, help_note, needs_help } = body;

    if (!id) {
      return Response.json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Get current task
    const current = await query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (current.rows.length === 0) {
      return Response.json({ error: 'Task not found' }, { status: 404 });
    }

    const task = current.rows[0];
    const updates = [];
    const values = [];
    let paramIndex = 1;

    // Archive
    if (body.archived !== undefined) {
      updates.push(`archived = $${paramIndex++}`);
      values.push(body.archived);
    }

    // Help request - James requests help
    if (help_note !== undefined) {
      updates.push(`help_note = $${paramIndex++}`);
      values.push(help_note);
    }
    if (needs_help !== undefined) {
      updates.push(`needs_help = $${paramIndex++}`);
      values.push(needs_help);
    }

    // Task completion - ONLY James can complete (completed_by = 'james')
    // Samantha NEVER marks tasks complete unless James explicitly asks to delete/remove/resolve
    if (completed !== undefined) {
      updates.push(`completed = $${paramIndex++}`);
      values.push(completed);
      updates.push(`completed_at = $${paramIndex++}`);
      values.push(completed ? new Date().toISOString() : null);
      updates.push(`completed_by = $${paramIndex++}`);
      values.push(completed ? 'james' : null);
    }

    if (updates.length === 0) {
      return Response.json({ task });
    }

    updates.push(`updated_at = $${paramIndex++}`);
    values.push(new Date().toISOString());
    values.push(id);

    const result = await query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, title, description, completed, completed_at, completed_by,
                 created_at, updated_at, archived, help_note, needs_help,
                 samantha_response, response_at, response_pulled_to_chat`,
      values
    );

    // Notify Samantha when help is requested
    if (needs_help && help_note) {
      await sendTelegramMessage(
        `🆘 HELP REQUESTED\n\nTask: "${task.title}"\nQuestion: ${help_note}`
      );
    }

    return Response.json({ task: result.rows[0] });
  } catch (err) {
    console.error('PATCH /api/tasks error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ error: 'Task ID is required' }, { status: 400 });
    }

    await query('DELETE FROM tasks WHERE id = $1', [id]);
    return Response.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/tasks error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
