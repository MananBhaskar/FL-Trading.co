export interface SundayClosingSummary {
  success: boolean;
  executedAt: string;
  timezone: 'Asia/Kolkata';
  totalGeneration: number;
  totalRepurchase: number;
  ranksPromoted: number;
  auditLogId?: string;
  payoutSchedule?: {
    nextClosing: string;
    windowReset: boolean;
  };
}

export interface SundayClosingResponse {
  success: boolean;
  message: string;
  data: SundayClosingSummary;
  error?: string;
}
