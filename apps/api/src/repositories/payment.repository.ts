import { query } from '../config/database.js';

export type PaymentStatus = 'created' | 'captured' | 'failed';

export interface StoredPayment {
  id: string;
  orderId: string;
  userId: string | null;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amountPaise: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRepository {
  create(input: {
    id: string;
    orderId: string;
    userId: string | null;
    razorpayOrderId: string;
    amountPaise: number;
    currency?: string;
  }): Promise<StoredPayment>;
  markCapturedByRazorpayOrderId(input: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }): Promise<StoredPayment | null>;
}

interface PaymentRow {
  id: string;
  order_id: string;
  user_id: string | null;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  currency: string;
  status: PaymentStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapPaymentRow(row: PaymentRow): StoredPayment {
  return {
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    amountPaise: row.amount_paise,
    currency: row.currency,
    status: row.status,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export const pgPaymentRepository: PaymentRepository = {
  async create(input): Promise<StoredPayment> {
    const result = await query<PaymentRow>(
      `
      INSERT INTO payments (id, order_id, user_id, razorpay_order_id, amount_paise, currency, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'created')
      RETURNING *
      `,
      [
        input.id,
        input.orderId,
        input.userId,
        input.razorpayOrderId,
        input.amountPaise,
        input.currency ?? 'INR',
      ],
    );
    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to persist payment record.');
    }
    return mapPaymentRow(row);
  },

  async markCapturedByRazorpayOrderId(input): Promise<StoredPayment | null> {
    const result = await query<PaymentRow>(
      `
      UPDATE payments
      SET
        razorpay_payment_id = $2,
        status = 'captured',
        updated_at = NOW()
      WHERE razorpay_order_id = $1
      RETURNING *
      `,
      [input.razorpayOrderId, input.razorpayPaymentId],
    );
    const row = result.rows[0];
    if (!row) return null;

    await query(
      `UPDATE orders SET status = 'paid', updated_at = NOW() WHERE id = $1 AND status IN ('quoted', 'confirmed')`,
      [row.order_id],
    );

    return mapPaymentRow(row);
  },
};
