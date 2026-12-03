import type { NextFunction, Request, Response } from 'express';
import { createEnquirySchema } from '../validators/enquiry.schema.js';
import type { EnquiryService } from '../services/enquiry.service.js';
import { logger } from '../utils/logger.js';

export function createEnquiryController(enquiryService: EnquiryService) {
  return {
    async submit(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const parsed = createEnquirySchema.safeParse(req.body);
        if (!parsed.success) {
          const firstIssue = parsed.error.issues[0];
          res.status(400).json({
            success: false,
            message: firstIssue?.message || 'Please check the submitted enquiry fields.',
          });
          return;
        }

        const stored = await enquiryService.submitEnquiry(parsed.data, req.appUser?.id ?? null);

        logger.info('Enquiry persisted successfully', {
          enquiryId: stored.id,
          service: parsed.data.service,
        });

        res.status(201).json({
          success: true,
          message: 'Your enquiry has been submitted successfully.',
          data: {
            id: stored.id,
          },
        });
      } catch (error) {
        next(error);
      }
    },
  };
}
