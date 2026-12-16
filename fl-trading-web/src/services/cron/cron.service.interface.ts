import { SundayClosingResponse } from '@/types/cron';

export interface ICronService {
  executeSundayClosing(secret?: string): Promise<SundayClosingResponse>;
}
