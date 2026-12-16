import { IPublicService } from './public.service.interface';
import { publicMockService } from './public.mock';
import { publicLiveService } from './public.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const publicService: IPublicService = {
  submitContact: (payload) => (isMockMode() ? publicMockService.submitContact(payload) : publicLiveService.submitContact(payload)),
  subscribeNewsletter: (payload) => (isMockMode() ? publicMockService.subscribeNewsletter(payload) : publicLiveService.subscribeNewsletter(payload)),
};

export * from './public.service.interface';
export { publicMockService, publicLiveService };
