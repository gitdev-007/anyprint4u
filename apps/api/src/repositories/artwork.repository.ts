import { query } from '../config/database.js';

export interface StoredArtworkFile {
  id: string;
  userId: string;
  enquiryId: string | null;
  fileKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  productId: string | null;
  specSummary: Record<string, unknown> | null;
  status: 'pending' | 'uploaded' | 'approved' | 'needs_fix';
  reviewNote: string | null;
  createdAt: string;
}

export interface CreateArtworkFileInput {
  id: string;
  userId: string;
  fileKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  productId?: string | null;
  specSummary?: Record<string, unknown> | null;
}

export interface ArtworkRepository {
  create(input: CreateArtworkFileInput): Promise<StoredArtworkFile>;
  listByUserId(userId: string): Promise<StoredArtworkFile[]>;
  listAll(): Promise<StoredArtworkFile[]>;
  findById(id: string): Promise<StoredArtworkFile | null>;
  findByIdAndUser(id: string, userId: string): Promise<StoredArtworkFile | null>;
  linkToEnquiry(id: string, userId: string, enquiryId: string): Promise<void>;
  updateReviewStatus(
    id: string,
    patch: { status: 'uploaded' | 'approved' | 'needs_fix'; reviewNote?: string | null },
  ): Promise<StoredArtworkFile | null>;
}

interface ArtworkRow {
  id: string;
  user_id: string;
  enquiry_id: string | null;
  file_key: string;
  original_filename: string;
  mime_type: string;
  size_bytes: string | number;
  product_id: string | null;
  spec_summary: Record<string, unknown> | null;
  status: 'pending' | 'uploaded' | 'approved' | 'needs_fix';
  review_note?: string | null;
  created_at: Date | string;
}

function mapArtworkRow(row: ArtworkRow): StoredArtworkFile {
  return {
    id: row.id,
    userId: row.user_id,
    enquiryId: row.enquiry_id,
    fileKey: row.file_key,
    originalFilename: row.original_filename,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes),
    productId: row.product_id,
    specSummary: row.spec_summary,
    status: row.status,
    reviewNote: row.review_note ?? null,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const pgArtworkRepository: ArtworkRepository = {
  async create(input): Promise<StoredArtworkFile> {
    const sql = `
      INSERT INTO artwork_files (
        id, user_id, file_key, original_filename, mime_type, size_bytes, product_id, spec_summary, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'uploaded')
      RETURNING *
    `;
    const result = await query<ArtworkRow>(sql, [
      input.id,
      input.userId,
      input.fileKey,
      input.originalFilename,
      input.mimeType,
      input.sizeBytes,
      input.productId ?? null,
      input.specSummary ? JSON.stringify(input.specSummary) : null,
    ]);
    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to save artwork metadata.');
    }
    return mapArtworkRow(row);
  },

  async listByUserId(userId: string): Promise<StoredArtworkFile[]> {
    const sql = `
      SELECT * FROM artwork_files
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 50
    `;
    const result = await query<ArtworkRow>(sql, [userId]);
    return result.rows.map(mapArtworkRow);
  },

  async findByIdAndUser(id: string, userId: string): Promise<StoredArtworkFile | null> {
    const sql = `
      SELECT * FROM artwork_files
      WHERE id = $1 AND user_id = $2
      LIMIT 1
    `;
    const result = await query<ArtworkRow>(sql, [id, userId]);
    const row = result.rows[0];
    return row ? mapArtworkRow(row) : null;
  },

  async linkToEnquiry(id: string, userId: string, enquiryId: string): Promise<void> {
    await query(
      `UPDATE artwork_files SET enquiry_id = $1 WHERE id = $2 AND user_id = $3`,
      [enquiryId, id, userId],
    );
  },

  async listAll(): Promise<StoredArtworkFile[]> {
    const result = await query<ArtworkRow>(
      `SELECT * FROM artwork_files ORDER BY created_at DESC LIMIT 100`,
    );
    return result.rows.map(mapArtworkRow);
  },

  async findById(id: string): Promise<StoredArtworkFile | null> {
    const result = await query<ArtworkRow>(`SELECT * FROM artwork_files WHERE id = $1 LIMIT 1`, [
      id,
    ]);
    const row = result.rows[0];
    return row ? mapArtworkRow(row) : null;
  },

  async updateReviewStatus(id, patch): Promise<StoredArtworkFile | null> {
    const result = await query<ArtworkRow>(
      `
      UPDATE artwork_files
      SET status = $2, review_note = COALESCE($3, review_note)
      WHERE id = $1
      RETURNING *
      `,
      [id, patch.status, patch.reviewNote ?? null],
    );
    const row = result.rows[0];
    return row ? mapArtworkRow(row) : null;
  },
};
