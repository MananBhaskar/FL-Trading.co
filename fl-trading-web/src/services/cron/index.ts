import { ICronService } from './cron.service.interface';
import { cronMockService } from './cron.mock';
import { cronLiveService } from './cron.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const cronService: ICronService = {
  executeSundayClosing: (secret) => (isMockMode() ? cronMockService.executeSundayClosing(secret) : cronLiveService.executeSundayClosing(secret)),
};

export * from './cron.service.interface';
export { cronMockService, cronLiveService };
