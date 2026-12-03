import { query } from '../config/database.js';
import type { CreateEnquiryInput } from '../validators/enquiry.schema.js';

export interface StoredEnquiry {
  id: string;
  createdAt: string;
}

export interface EnquiryRepository {
  create(id: string, input: CreateEnquiryInput, userId?: string | null): Promise<StoredEnquiry>;
}

export const pgEnquiryRepository: EnquiryRepository = {
  async create(
    id: string,
    input: CreateEnquiryInput,
    userId: string | null = null,
  ): Promise<StoredEnquiry> {
    const sql = `
      INSERT INTO enquiries (
        id,
        user_id,
        name,
        phone,
        email,
        service,
        quantity,
        message,
        source,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'new')
      RETURNING id, created_at
    `;

    const params = [
      id,
      userId,
      input.name,
      input.phone,
      input.email ?? null,
      input.service,
      input.quantity ?? null,
      input.message,
      input.source,
    ];

    const result = await query<{ id: string; created_at: Date | string }>(sql, params);
    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to persist enquiry record.');
    }

    return {
      id: row.id,
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    };
  },
};
