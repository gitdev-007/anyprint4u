import { query } from '../config/database.js';
import type { AccountSegment } from '../services/local-auth.service.js';

export interface AppUser {
  id: string;
  auth0Sub: string | null;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  accountSegment: AccountSegment;
  whatsappNumber: string | null;
  alternatePhone: string | null;
  needsGstInvoice: boolean;
  gstin: string | null;
  companyName: string | null;
  deliveryAddress: string | null;
  deliveryPincode: string | null;
  deliveryCity: string | null;
  deliveryState: string | null;
  emailVerified: boolean;
  whatsappVerified: boolean;
  superCoins: number;
  createdAt: string;
}

export interface UserWithPassword extends AppUser {
  passwordHash: string | null;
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

export interface CreateLocalUserInput {
  accountSegment: AccountSegment;
  name: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  alternatePhone?: string | null;
  needsGstInvoice: boolean;
  gstin?: string | null;
  companyName?: string | null;
  deliveryAddress: string;
  deliveryPincode: string;
  deliveryCity: string;
  deliveryState: string;
  passwordHash: string;
  emailVerified?: boolean;
  whatsappVerified?: boolean;
}

export interface UserRepository {
  upsertByAuth0Sub(input: {
    auth0Sub: string;
    email?: string;
    name?: string;
  }): Promise<AppUser>;
  findById?(id: string): Promise<AppUser | null>;
  findByMobileForLogin?(mobile: string): Promise<UserWithPassword | null>;
  findByEmail?(email: string): Promise<AppUser | null>;
  createLocalUser?(input: CreateLocalUserInput): Promise<AppUser>;
  updatePasswordByEmail?(email: string, passwordHash: string): Promise<boolean>;
  createOtp?(input: {
    channel: 'email' | 'whatsapp';
    target: string;
    purpose: 'verify_email' | 'verify_whatsapp' | 'reset_password';
    codeHash: string;
    expiresAt: Date;
  }): Promise<void>;
  verifyOtp?(input: {
    channel: 'email' | 'whatsapp';
    target: string;
    purpose: 'verify_email' | 'verify_whatsapp' | 'reset_password';
    codeHash: string;
  }): Promise<boolean>;
  updateProfile?(
    userId: string,
    input: {
      name: string;
      phone?: string | null;
      deliveryAddress?: string | null;
      deliveryPincode?: string | null;
      deliveryCity?: string | null;
      deliveryState?: string | null;
      needsGstInvoice?: boolean;
      gstin?: string | null;
      companyName?: string | null;
    },
  ): Promise<AppUser | null>;
  listEnquiriesByUserId(userId: string): Promise<UserEnquirySummary[]>;
}

interface UserRow {
  id: string;
  auth0_sub: string | null;
  email: string;
  name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  account_segment?: AccountSegment | null;
  whatsapp_number?: string | null;
  alternate_phone?: string | null;
  needs_gst_invoice?: boolean | null;
  gstin?: string | null;
  company_name?: string | null;
  delivery_address?: string | null;
  delivery_pincode?: string | null;
  delivery_city?: string | null;
  delivery_state?: string | null;
  email_verified?: boolean | null;
  whatsapp_verified?: boolean | null;
  super_coins?: number | null;
  password_hash?: string | null;
  created_at: Date | string;
}

const USER_SELECT_COLUMNS = `
  id, auth0_sub, email, name, phone, role,
  account_segment, whatsapp_number, alternate_phone,
  needs_gst_invoice, gstin, company_name,
  delivery_address, delivery_pincode, delivery_city, delivery_state,
  email_verified, whatsapp_verified, super_coins,
  created_at
`;

function mapUserRow(row: UserRow): AppUser {
  return {
    id: row.id,
    auth0Sub: row.auth0_sub,
    email: row.email,
    name: row.name,
    phone: row.phone,
    role: row.role,
    accountSegment: row.account_segment ?? 'CUSTOMER',
    whatsappNumber: row.whatsapp_number ?? row.phone ?? null,
    alternatePhone: row.alternate_phone ?? null,
    needsGstInvoice: Boolean(row.needs_gst_invoice),
    gstin: row.gstin ?? null,
    companyName: row.company_name ?? null,
    deliveryAddress: row.delivery_address ?? null,
    deliveryPincode: row.delivery_pincode ?? null,
    deliveryCity: row.delivery_city ?? null,
    deliveryState: row.delivery_state ?? null,
    emailVerified: Boolean(row.email_verified),
    whatsappVerified: Boolean(row.whatsapp_verified),
    superCoins: Number(row.super_coins ?? 0),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const pgUserRepository: UserRepository = {
  async upsertByAuth0Sub(input): Promise<AppUser> {
    const sql = `
      INSERT INTO users (auth0_sub, email, name, email_verified)
      VALUES ($1, $2, $3, TRUE)
      ON CONFLICT (auth0_sub) DO UPDATE SET
        email = CASE WHEN EXCLUDED.email <> '' THEN EXCLUDED.email ELSE users.email END,
        name = COALESCE(NULLIF(EXCLUDED.name, ''), users.name),
        updated_at = NOW()
      RETURNING ${USER_SELECT_COLUMNS}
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

  async findById(id: string): Promise<AppUser | null> {
    const result = await query<UserRow>(
      `SELECT ${USER_SELECT_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
      [id],
    );
    const row = result.rows[0];
    return row ? mapUserRow(row) : null;
  },

  async findByMobileForLogin(mobile: string): Promise<UserWithPassword | null> {
    const clean = mobile.replace(/\D/g, '').slice(-10);
    const result = await query<UserRow>(
      `
      SELECT ${USER_SELECT_COLUMNS}, password_hash
      FROM users
      WHERE phone = $1 OR whatsapp_number = $1
      LIMIT 1
      `,
      [clean],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      ...mapUserRow(row),
      passwordHash: row.password_hash ?? null,
    };
  },

  async findByEmail(email: string): Promise<AppUser | null> {
    const result = await query<UserRow>(
      `SELECT ${USER_SELECT_COLUMNS} FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email.trim()],
    );
    const row = result.rows[0];
    return row ? mapUserRow(row) : null;
  },

  async createLocalUser(input: CreateLocalUserInput): Promise<AppUser> {
    const sql = `
      INSERT INTO users (
        auth0_sub, email, name, phone, role,
        account_segment, whatsapp_number, alternate_phone,
        needs_gst_invoice, gstin, company_name,
        delivery_address, delivery_pincode, delivery_city, delivery_state,
        password_hash, email_verified, whatsapp_verified, super_coins
      )
      VALUES (
        NULL, $1, $2, $3, 'customer',
        $4, $5, $6,
        $7, $8, $9,
        $10, $11, $12, $13,
        $14, $15, $16, 50
      )
      RETURNING ${USER_SELECT_COLUMNS}
    `;
    const result = await query<UserRow>(sql, [
      input.email.trim().toLowerCase(),
      input.name.trim(),
      input.phone,
      input.accountSegment,
      input.whatsappNumber,
      input.alternatePhone ?? null,
      input.needsGstInvoice,
      input.gstin ?? null,
      input.companyName ?? null,
      input.deliveryAddress.trim(),
      input.deliveryPincode.trim(),
      input.deliveryCity.trim(),
      input.deliveryState.trim(),
      input.passwordHash,
      Boolean(input.emailVerified),
      Boolean(input.whatsappVerified),
    ]);
    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to create user account.');
    }
    return mapUserRow(row);
  },

  async updatePasswordByEmail(email: string, passwordHash: string): Promise<boolean> {
    const result = await query<{ id: string }>(
      `
      UPDATE users
      SET password_hash = $2, updated_at = NOW()
      WHERE LOWER(email) = LOWER($1)
      RETURNING id
      `,
      [email.trim(), passwordHash],
    );
    return Boolean(result.rows[0]);
  },

  async createOtp(input): Promise<void> {
    await query(
      `
      INSERT INTO auth_otps (channel, target, purpose, code_hash, expires_at)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [
        input.channel,
        input.target.trim().toLowerCase(),
        input.purpose,
        input.codeHash,
        input.expiresAt,
      ],
    );
  },

  async verifyOtp(input): Promise<boolean> {
    const result = await query<{ id: string }>(
      `
      UPDATE auth_otps
      SET verified_at = NOW()
      WHERE id = (
        SELECT id
        FROM auth_otps
        WHERE channel = $1
          AND target = $2
          AND purpose = $3
          AND code_hash = $4
          AND verified_at IS NULL
          AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
      )
      RETURNING id
      `,
      [
        input.channel,
        input.target.trim().toLowerCase(),
        input.purpose,
        input.codeHash,
      ],
    );
    return Boolean(result.rows[0]);
  },

  async updateProfile(
    userId: string,
    input: {
      name: string;
      phone?: string | null;
      deliveryAddress?: string | null;
      deliveryPincode?: string | null;
      deliveryCity?: string | null;
      deliveryState?: string | null;
      needsGstInvoice?: boolean;
      gstin?: string | null;
      companyName?: string | null;
    },
  ): Promise<AppUser | null> {
    const result = await query<UserRow>(
      `
      UPDATE users
      SET
        name = $2,
        phone = COALESCE(NULLIF($3, ''), phone),
        delivery_address = COALESCE($4, delivery_address),
        delivery_pincode = COALESCE($5, delivery_pincode),
        delivery_city = COALESCE($6, delivery_city),
        delivery_state = COALESCE($7, delivery_state),
        needs_gst_invoice = COALESCE($8, needs_gst_invoice),
        gstin = COALESCE($9, gstin),
        company_name = COALESCE($10, company_name),
        updated_at = NOW()
      WHERE id = $1
      RETURNING ${USER_SELECT_COLUMNS}
      `,
      [
        userId,
        input.name,
        input.phone ?? null,
        input.deliveryAddress ?? null,
        input.deliveryPincode ?? null,
        input.deliveryCity ?? null,
        input.deliveryState ?? null,
        input.needsGstInvoice ?? null,
        input.gstin ?? null,
        input.companyName ?? null,
      ],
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
