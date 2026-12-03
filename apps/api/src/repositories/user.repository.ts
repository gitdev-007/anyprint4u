import { query } from '../config/database.js';

export interface AppUser {
  id: string;
  auth0Sub: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface UserEnquirySummary {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: number | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface UserRepository {
  upsertByAuth0Sub(input: {
    auth0Sub: string;
    email?: string;
    name?: string;
  }): Promise<AppUser>;
  updateProfile?(
    userId: string,
    input: { name: string; phone?: string | null },
  ): Promise<AppUser | null>;
  listEnquiriesByUserId(userId: string): Promise<UserEnquirySummary[]>;
}

interface UserRow {
  id: string;
  auth0_sub: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  created_at: Date | string;
}

function mapUserRow(row: UserRow): AppUser {
  return {
    id: row.id,
    auth0Sub: row.auth0_sub,
    email: row.email,
    name: row.name,
    phone: row.phone,
    role: row.role,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const pgUserRepository: UserRepository = {
  async upsertByAuth0Sub(input): Promise<AppUser> {
    const sql = `
      INSERT INTO users (auth0_sub, email, name)
      VALUES ($1, $2, $3)
      ON CONFLICT (auth0_sub) DO UPDATE SET
        email = CASE WHEN EXCLUDED.email <> '' THEN EXCLUDED.email ELSE users.email END,
        name = COALESCE(NULLIF(EXCLUDED.name, ''), users.name),
        updated_at = NOW()
      RETURNING id, auth0_sub, email, name, phone, role, created_at
    `;
    const result = await query<UserRow>(sql, [
      input.auth0Sub,
      input.email ?? '',
      input.name ?? null,
    ]);
    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to sync authenticated user.');
    }
    return mapUserRow(row);
  },

  async updateProfile(
    userId: string,
    input: { name: string; phone?: string | null },
  ): Promise<AppUser | null> {
    const result = await query<UserRow>(
      `
      UPDATE users
      SET
        name = $2,
        phone = COALESCE(NULLIF($3, ''), phone),
        updated_at = NOW()
      WHERE id = $1
      RETURNING id, auth0_sub, email, name, phone, role, created_at
      `,
      [userId, input.name, input.phone ?? null],
    );
    const row = result.rows[0];
    return row ? mapUserRow(row) : null;
  },

  async listEnquiriesByUserId(userId: string): Promise<UserEnquirySummary[]> {
    const sql = `
      SELECT id, name, phone, email, service, quantity, message, status, created_at
      FROM enquiries
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 50
    `;
    const result = await query<{
      id: string;
      name: string;
      phone: string;
      email: string | null;
      service: string;
      quantity: number | null;
      message: string;
      status: string;
      created_at: Date | string;
    }>(sql, [userId]);

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      service: row.service,
      quantity: row.quantity,
      message: row.message,
      status: row.status,
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    }));
  },
};
