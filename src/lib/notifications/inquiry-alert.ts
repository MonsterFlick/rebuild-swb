import { getServerEnv } from '@/env';
import type { InquiryPayload } from '@/lib/validation/inquiry';

export async function dispatchInquiryNotification(inquiry: InquiryPayload, inquiryId: string) {
  const env = getServerEnv();
  const tasks: Promise<unknown>[] = [];

  const summaryLines = [
    `New SoWeBuild Project Inquiry (#${inquiryId.slice(0, 8)})`,
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone/WhatsApp: ${inquiry.phone}` : null,
    `Type: ${inquiry.projectType}`,
    inquiry.budgetRange && inquiry.budgetRange !== 'Not sure yet'
      ? `Budget: ${inquiry.budgetRange}`
      : null,
    `Timeline: ${inquiry.timeline}`,
    `Brief: ${inquiry.brief.slice(0, 1200)}`,
  ]
    .filter(Boolean)
    .join('\n');

  if (env.NOTIFY_WEBHOOK_URL) {
    const isDiscord = env.NOTIFY_WEBHOOK_URL.includes('discord.com/api/webhooks');
    const isTelegram = env.NOTIFY_WEBHOOK_URL.includes('api.telegram.org');

    const body = isDiscord
      ? JSON.stringify({
          username: 'SoWeBuild Inquiries',
          embeds: [
            {
              title: `New Project Inquiry · ${inquiry.projectType}`,
              color: 0x7c3aed,
              fields: [
                { name: 'Name', value: inquiry.name, inline: true },
                { name: 'Email', value: inquiry.email, inline: true },
                ...(inquiry.phone
                  ? [{ name: 'Phone / WhatsApp', value: inquiry.phone, inline: true }]
                  : []),
                { name: 'Timeline', value: inquiry.timeline, inline: true },
                { name: 'Brief', value: inquiry.brief.slice(0, 1024), inline: false },
              ],
              footer: { text: `Ref #${inquiryId.slice(0, 8)}` },
              timestamp: new Date().toISOString(),
            },
          ],
        })
      : isTelegram
        ? JSON.stringify({ text: summaryLines })
        : JSON.stringify({ text: summaryLines, inquiryId, inquiry });

    tasks.push(
      fetch(env.NOTIFY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
        .then((res) => {
          if (!res.ok) {
            console.error('[INQUIRY WEBHOOK HTTP ERROR]', res.status, res.statusText);
          }
        })
        .catch((err) => console.error('[INQUIRY WEBHOOK ERROR]', err))
    );
  }

  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL_TO) {
    tasks.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.NOTIFY_EMAIL_FROM || 'SoWeBuild <notifications@sowebuild.in>',
          to: [env.NOTIFY_EMAIL_TO],
          reply_to: inquiry.email,
          subject: `[SoWeBuild Inquiry] ${inquiry.projectType} - ${inquiry.name}`,
          text: summaryLines,
        }),
      }).catch((err) => console.error('[INQUIRY RESEND ERROR]', err))
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}
