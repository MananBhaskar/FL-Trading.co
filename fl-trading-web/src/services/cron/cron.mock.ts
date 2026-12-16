import { ICronService } from './cron.service.interface';
import { SundayClosingResponse } from '@/types/cron';
import { MOCK_SUNDAY_CLOSING_SUMMARY } from '@/mock/cron.mock.data';

export class CronMockService implements ICronService {
  async executeSundayClosing(_secret?: string): Promise<SundayClosingResponse> {
    await new Promise(r => setTimeout(r, 150));
    return {
      success: true,
      message: 'Weekly calculations executed successfully in Indian Standard Time (Asia/Kolkata)',
      data: { ...MOCK_SUNDAY_CLOSING_SUMMARY },
    };
  }
}

export const cronMockService = new CronMockService();
