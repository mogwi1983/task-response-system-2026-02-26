#!/usr/bin/env node
/**
 * Samantha submits a response to a task (max 350 chars)
 * Usage: node scripts/samantha-submit-response.js <taskId> "<response text>"
 * Or with env: TASK_ID and SAMANTHA_RESPONSE
 */
const taskId = process.argv[2] || process.env.TASK_ID;
const response = process.argv[3] || process.env.SAMANTHA_RESPONSE;

if (!taskId || !response) {
  console.error('Usage: node samantha-submit-response.js <taskId> "<response>"');
  process.exit(1);
}

const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

async function submit() {
  const res = await fetch(`${baseUrl}/api/tasks/response`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId, samantha_response: response }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error('Failed:', res.status, err.error || res.statusText);
    process.exit(1);
  }

  const { task } = await res.json();
  console.log('Response added to task:', task.title);
}

submit();
