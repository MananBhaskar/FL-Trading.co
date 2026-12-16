import { IPublicService } from './public.service.interface';
import {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
  NewsletterPayload,
  NewsletterResponse,
} from '@/types/public';
import { apiClient } from '@/services/apiClient';

export class PublicLiveService implements IPublicService {
  async submitContact(payload: ContactSubmissionPayload): Promise<ContactSubmissionResponse> {
    const body: ContactSubmissionPayload = {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      category: payload.category?.trim() || 'General Inquiry',
      message: payload.message.trim(),
      ...(payload.associateId?.trim() ? { associateId: payload.associateId.trim() } : {}),
    };
    const res = await apiClient.post<ContactSubmissionResponse>('/api/public/contact', body, {
      skipAuth: true,
    });
    return res;
  }

  async subscribeNewsletter(payload: NewsletterPayload): Promise<NewsletterResponse> {
    const res = await apiClient.post<NewsletterResponse>('/api/public/newsletter', payload, {
      skipAuth: true,
    });
    return res;
  }
}

export const publicLiveService = new PublicLiveService();
