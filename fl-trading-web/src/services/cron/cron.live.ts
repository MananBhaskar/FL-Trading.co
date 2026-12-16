import { ICronService } from './cron.service.interface';
import { SundayClosingResponse } from '@/types/cron';
import { apiClient } from '@/services/apiClient';

export class CronLiveService implements ICronService {
  async executeSundayClosing(secret?: string): Promise<SundayClosingResponse> {
    const headers: Record<string, string> = {};
    if (secret) headers['x-cron-secret'] = secret;

    const res = await apiClient.post<SundayClosingResponse>('/api/cron/sunday-closing', {}, { headers });
    return res;
  }
}

export const cronLiveService = new CronLiveService();
