import {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
  NewsletterPayload,
  NewsletterResponse,
} from '@/types/public';

export interface IPublicService {
  submitContact(payload: ContactSubmissionPayload): Promise<ContactSubmissionResponse>;
  subscribeNewsletter(payload: NewsletterPayload): Promise<NewsletterResponse>;
}
