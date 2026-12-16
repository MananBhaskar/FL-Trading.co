import { SundayClosingSummary } from '@/types/cron';

export const MOCK_SUNDAY_CLOSING_SUMMARY: SundayClosingSummary = {
  success: true,
  executedAt: 'Sunday, 22 November 2026 at 11:59:59 pm IST',
  timezone: 'Asia/Kolkata',
  totalGeneration: 28450,
  totalRepurchase: 3450,
  ranksPromoted: 1,
  auditLogId: 'AUD-908124',
  payoutSchedule: {
    nextClosing: 'Sunday, 29 November 2026 at 11:59:59 pm IST',
    windowReset: true,
  },
};
