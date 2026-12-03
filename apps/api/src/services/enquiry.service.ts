import { randomUUID } from 'node:crypto';
import type { EnquiryRepository, StoredEnquiry } from '../repositories/enquiry.repository.js';
import { pgEnquiryRepository } from '../repositories/enquiry.repository.js';
import type { CreateEnquiryInput } from '../validators/enquiry.schema.js';

export interface EnquiryService {
  submitEnquiry(input: CreateEnquiryInput, userId?: string | null): Promise<StoredEnquiry>;
}

export function createEnquiryService(
  repository: EnquiryRepository = pgEnquiryRepository,
): EnquiryService {
  return {
    async submitEnquiry(
      input: CreateEnquiryInput,
      userId: string | null = null,
    ): Promise<StoredEnquiry> {
      const id = randomUUID();
      return repository.create(id, input, userId);
    },
  };
}
