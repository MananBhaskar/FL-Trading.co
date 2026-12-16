export interface ContactSubmissionPayload {
  name: string;
  phone: string;
  email: string;
  associateId?: string;
  category?: string;
  message: string;
}

export interface ContactSubmissionResponse {
  success: boolean;
  message: string;
  ticketId?: string;
  data?: {
    id?: string;
    ticketId: string;
    submittedAt: string;
  };
  error?: string;
}

export interface NewsletterPayload {
  email: string;
}

export interface NewsletterResponse {
  success: boolean;
  message: string;
  error?: string;
}
