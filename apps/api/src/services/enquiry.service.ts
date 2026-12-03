import { randomUUID } from 'node:crypto';
import type { ArtworkRepository } from '../repositories/artwork.repository.js';
import { pgArtworkRepository } from '../repositories/artwork.repository.js';
import type { EnquiryRepository, StoredEnquiry } from '../repositories/enquiry.repository.js';
import { pgEnquiryRepository } from '../repositories/enquiry.repository.js';
import type { EmailService } from './email.service.js';
import { resendEmailService } from './email.service.js';
import type { CreateEnquiryInput } from '../validators/enquiry.schema.js';

export interface EnquiryService {
  submitEnquiry(input: CreateEnquiryInput, userId?: string | null): Promise<StoredEnquiry>;
}

export function createEnquiryService(
  repository: EnquiryRepository = pgEnquiryRepository,
  artworkRepository: ArtworkRepository = pgArtworkRepository,
  emailService: EmailService = resendEmailService,
): EnquiryService {
  return {
    async submitEnquiry(
      input: CreateEnquiryInput,
      userId: string | null = null,
    ): Promise<StoredEnquiry> {
      const id = randomUUID();
      const stored = await repository.create(id, input, userId);
      if (userId && input.artworkFileId) {
        await artworkRepository.linkToEnquiry(input.artworkFileId, userId, stored.id);
      }
      void emailService.sendNewEnquiryAlert({
        enquiryId: stored.id,
        name: input.name,
        phone: input.phone,
        email: input.email,
        service: input.service,
        quantity: input.quantity,
        message: input.message,
        source: input.source,
      });
      if (input.email) {
        void emailService.sendEnquiryConfirmation({
          to: input.email,
          enquiryId: stored.id,
          name: input.name,
          service: input.service,
          quantity: input.quantity,
        });
      }
      return stored;
    },
  };
}
