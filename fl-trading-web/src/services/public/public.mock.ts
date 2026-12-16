import { IPublicService } from './public.service.interface';
import {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
  NewsletterPayload,
  NewsletterResponse,
} from '@/types/public';
import { MOCK_CONTACT_SUBMISSION } from '@/mock/public.mock.data';

export class PublicMockService implements IPublicService {
  async submitContact(payload: ContactSubmissionPayload): Promise<ContactSubmissionResponse> {
    await new Promise(r => setTimeout(r, 200));
    if (!payload.name || !payload.email || !payload.message) {
      return { success: false, message: 'Please fill in all mandatory fields.', error: 'Validation failed' };
    }
    return {
      success: true,
      message: 'Thank you! Your inquiry has been registered. Ticket #' + MOCK_CONTACT_SUBMISSION.ticketId,
      data: { ...MOCK_CONTACT_SUBMISSION },
    };
  }

  async subscribeNewsletter(payload: NewsletterPayload): Promise<NewsletterResponse> {
    await new Promise(r => setTimeout(r, 150));
    if (!payload.email || !payload.email.includes('@')) {
      return { success: false, message: 'Please enter a valid email address.', error: 'Invalid email' };
    }
    return {
      success: true,
      message: 'Thank you for subscribing to SS Healthcare official updates!',
    };
  }
}

export const publicMockService = new PublicMockService();
