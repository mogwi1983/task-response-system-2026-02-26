/**
 * Telegram notification utilities
 * Sends messages to James via Telegram bot
 */
const TELEGRAM_API = 'https://api.telegram.org/bot';

export async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn('Telegram not configured: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing');
    return { ok: false, error: 'Telegram not configured' };
  }

  try {
    const response = await fetch(`${TELEGRAM_API}${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('Telegram API error:', data);
      return { ok: false, error: data.description };
    }
    return { ok: true };
  } catch (err) {
    console.error('Telegram send error:', err);
    return { ok: false, error: err.message };
  }
}

export function formatTaskDiscussionMessage(task) {
  return `💬 TASK DISCUSSION STARTED

Task: "${task.title}"
Your Question: "${task.help_note || 'N/A'}"
My Response: "${task.samantha_response || 'N/A'}"

Reply to continue conversation about this task.`;
}
