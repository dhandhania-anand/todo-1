import { Resend } from 'resend'
import type { PayloadRequest } from 'payload'
import type { Todo, Category } from '@/payload-types'

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY is not set')
  return new Resend(key)
}

function getDaysBoundary(daysFromNow: number): { start: string; end: string } {
  const start = new Date()
  start.setDate(start.getDate() + daysFromNow)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setHours(23, 59, 59, 999)
  return { start: start.toISOString(), end: end.toISOString() }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function buildEmailHTML(todos: (Todo & { category?: Category | null })[], label: string): string {
  const rows = todos
    .map((t) => {
      const cat = typeof t.category === 'object' && t.category ? t.category.name : null
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;">
            <strong style="color:#18181b;">${t.title}</strong>
            ${t.description ? `<div style="color:#6b7280;font-size:14px;margin-top:2px;">${t.description}</div>` : ''}
            ${cat ? `<span style="display:inline-block;margin-top:4px;padding:2px 8px;border-radius:9999px;background:#ede9fe;color:#5b21b6;font-size:12px;">${cat}</span>` : ''}
          </td>
          <td style="padding:10px 0 10px 16px;border-bottom:1px solid #e5e7eb;white-space:nowrap;color:#6b7280;font-size:14px;vertical-align:top;">
            ${t.dueDate ? formatDate(t.dueDate) : ''}
          </td>
        </tr>`
    })
    .join('')

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f9fafb;margin:0;padding:32px 16px;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e5e7eb;overflow:hidden;">
    <div style="background:#4f46e5;padding:24px 28px;">
      <h1 style="margin:0;color:#fff;font-size:20px;">Taskly Reminders</h1>
      <p style="margin:4px 0 0;color:#c7d2fe;font-size:14px;">${label}</p>
    </div>
    <div style="padding:24px 28px;">
      <p style="margin:0 0 16px;color:#374151;">
        You have <strong>${todos.length} task${todos.length === 1 ? '' : 's'}</strong> due ${label.toLowerCase()}.
      </p>
      <table style="width:100%;border-collapse:collapse;">
        ${rows}
      </table>
    </div>
    <div style="padding:16px 28px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af;">
      Sent by Taskly &mdash; your personal todo app.
    </div>
  </div>
</body>
</html>`
}

export async function runDueTodosCheck({ req }: { req: PayloadRequest }) {
  const to = process.env.REMINDER_EMAIL_TO
  const from = process.env.REMINDER_EMAIL_FROM || 'onboarding@resend.dev'

  if (!to) {
    req.payload.logger.warn('REMINDER_EMAIL_TO is not set — skipping reminder check')
    return { output: { sent: 0 } }
  }

  const oneDayBounds = getDaysBoundary(1)
  const sevenDayBounds = getDaysBoundary(7)

  const [oneDayResult, sevenDayResult] = await Promise.all([
    req.payload.find({
      collection: 'todos',
      where: {
        and: [
          { dueDate: { greater_than_equal: oneDayBounds.start } },
          { dueDate: { less_than_equal: oneDayBounds.end } },
          { status: { not_equals: 'done' } },
        ],
      },
      depth: 1,
      limit: 100,
      req,
    }),
    req.payload.find({
      collection: 'todos',
      where: {
        and: [
          { dueDate: { greater_than_equal: sevenDayBounds.start } },
          { dueDate: { less_than_equal: sevenDayBounds.end } },
          { status: { not_equals: 'done' } },
        ],
      },
      depth: 1,
      limit: 100,
      req,
    }),
  ])

  let sent = 0

  const oneDayTodos = oneDayResult.docs as (Todo & { category?: Category | null })[]
  const sevenDayTodos = sevenDayResult.docs as (Todo & { category?: Category | null })[]

  if (oneDayTodos.length > 0) {
    await getResend().emails.send({
      from,
      to,
      subject: `⏰ ${oneDayTodos.length} task${oneDayTodos.length === 1 ? '' : 's'} due tomorrow`,
      html: buildEmailHTML(oneDayTodos, 'Tomorrow'),
    })
    sent++
  }

  if (sevenDayTodos.length > 0) {
    await getResend().emails.send({
      from,
      to,
      subject: `📅 ${sevenDayTodos.length} task${sevenDayTodos.length === 1 ? '' : 's'} due in 1 week`,
      html: buildEmailHTML(sevenDayTodos, 'In 1 week'),
    })
    sent++
  }

  req.payload.logger.info(
    `Reminder check complete: ${oneDayTodos.length} due tomorrow, ${sevenDayTodos.length} due in 7 days. Emails sent: ${sent}`,
  )

  return { output: { sent } }
}
