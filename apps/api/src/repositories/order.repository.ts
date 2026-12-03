import { query } from '../config/database.js';

export type OrderStatus =
  | 'quoted'
  | 'confirmed'
  | 'paid'
  | 'in_production'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'cancelled';

export interface StoredOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  enquiryId: string | null;
  artworkFileId: string | null;
  title: string;
  quantity: number | null;
  quoteAmountInr: number | null;
  gstAmountInr: number | null;
  turnaroundDays: number | null;
  adminNotes: string | null;
  trackingCode: string | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminEnquiryItem {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  quantity: number | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface CreateOrderFromEnquiryInput {
  id: string;
  orderNumber: string;
  enquiryId: string;
  quoteAmountInr: number;
  gstAmountInr?: number | null;
  turnaroundDays?: number | null;
  adminNotes?: string | null;
}

export interface CreateCheckoutOrderInput {
  enquiryId: string;
  orderId: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  service: string;
  title: string;
  quantity: number | null;
  quoteAmountInr: number;
  gstAmountInr: number;
  turnaroundDays: number | null;
  artworkFileId: string | null;
  enquiryMessage: string;
  adminNotes: string | null;
}

export interface OrderRepository {
  createFromEnquiry(input: CreateOrderFromEnquiryInput): Promise<StoredOrder>;
  createCheckoutOrder?(input: CreateCheckoutOrderInput): Promise<StoredOrder>;
  claimGuestOrder?(id: string, userId: string): Promise<StoredOrder | null>;
  listAllOrders(): Promise<StoredOrder[]>;
  listAllEnquiries(): Promise<AdminEnquiryItem[]>;
  listOrdersByUserId(userId: string): Promise<StoredOrder[]>;
  findOrderByIdAndUser(id: string, userId: string): Promise<StoredOrder | null>;
  updateOrderStatus(
    id: string,
    patch: { status: OrderStatus; trackingCode?: string | null; adminNotes?: string | null },
  ): Promise<StoredOrder | null>;
  confirmOrderByCustomer(id: string, userId: string): Promise<StoredOrder | null>;
}

interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  enquiry_id: string | null;
  artwork_file_id: string | null;
  title: string;
  quantity: number | null;
  quote_amount_inr: number | null;
  gst_amount_inr: number | null;
  turnaround_days: number | null;
  admin_notes: string | null;
  tracking_code: string | null;
  status: OrderStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapOrderRow(row: OrderRow): StoredOrder {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    enquiryId: row.enquiry_id,
    artworkFileId: row.artwork_file_id,
    title: row.title,
    quantity: row.quantity,
    quoteAmountInr: row.quote_amount_inr,
    gstAmountInr: row.gst_amount_inr,
    turnaroundDays: row.turnaround_days,
    adminNotes: row.admin_notes,
    trackingCode: row.tracking_code,
    status: row.status,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export const pgOrderRepository: OrderRepository = {
  async createFromEnquiry(input): Promise<StoredOrder> {
    const enqRes = await query<{
      id: string;
      user_id: string | null;
      service: string;
      quantity: number | null;
    }>(`SELECT id, user_id, service, quantity FROM enquiries WHERE id = $1 LIMIT 1`, [
      input.enquiryId,
    ]);
    const enquiry = enqRes.rows[0];
    if (!enquiry) {
      throw new Error('Enquiry not found.');
    }

    const artRes = await query<{ id: string }>(
      `SELECT id FROM artwork_files WHERE enquiry_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [enquiry.id],
    );
    const artworkFileId = artRes.rows[0]?.id ?? null;

    const sql = `
      INSERT INTO orders (
        id, order_number, user_id, enquiry_id, artwork_file_id,
        title, quantity, quote_amount_inr, gst_amount_inr, turnaround_days, admin_notes, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'quoted')
      RETURNING *
    `;
    const result = await query<OrderRow>(sql, [
      input.id,
      input.orderNumber,
      enquiry.user_id,
      enquiry.id,
      artworkFileId,
      enquiry.service,
      enquiry.quantity,
      input.quoteAmountInr,
      input.gstAmountInr ?? null,
      input.turnaroundDays ?? null,
      input.adminNotes ?? null,
    ]);

    await query(`UPDATE enquiries SET status = 'quoted' WHERE id = $1`, [enquiry.id]);

    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to create order quote.');
    }
    return mapOrderRow(row);
  },

  async createCheckoutOrder(input): Promise<StoredOrder> {
    await query(
      `
      INSERT INTO enquiries (id, name, phone, email, service, quantity, message, source, user_id, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'cart_checkout', $8, 'quoted')
      `,
      [
        input.enquiryId,
        input.customerName,
        input.customerPhone,
        input.customerEmail,
        input.service,
        input.quantity,
        input.enquiryMessage,
        input.userId,
      ],
    );

    if (input.artworkFileId && input.userId) {
      await query(
        `
        UPDATE artwork_files
        SET enquiry_id = $1
        WHERE id = $2 AND user_id = $3 AND enquiry_id IS NULL
        `,
        [input.enquiryId, input.artworkFileId, input.userId],
      );
    }

    const result = await query<OrderRow>(
      `
      INSERT INTO orders (
        id, order_number, user_id, enquiry_id, artwork_file_id,
        title, quantity, quote_amount_inr, gst_amount_inr, turnaround_days, admin_notes, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'confirmed')
      RETURNING *
      `,
      [
        input.orderId,
        input.orderNumber,
        input.userId,
        input.enquiryId,
        input.artworkFileId,
        input.title,
        input.quantity,
        input.quoteAmountInr,
        input.gstAmountInr,
        input.turnaroundDays,
        input.adminNotes,
      ],
    );

    const row = result.rows[0];
    if (!row) {
      throw new Error('Failed to place checkout order.');
    }
    return mapOrderRow(row);
  },

  async claimGuestOrder(id: string, userId: string): Promise<StoredOrder | null> {
    const result = await query<OrderRow>(
      `
      UPDATE orders
      SET user_id = $2, updated_at = NOW()
      WHERE id = $1 AND user_id IS NULL
      RETURNING *
      `,
      [id, userId],
    );
    const row = result.rows[0];
    if (!row) {
      return this.findOrderByIdAndUser(id, userId);
    }
    if (row.enquiry_id) {
      await query(
        `UPDATE enquiries SET user_id = $2 WHERE id = $1 AND user_id IS NULL`,
        [row.enquiry_id, userId],
      );
    }
    return mapOrderRow(row);
  },

  async listAllOrders(): Promise<StoredOrder[]> {
    const result = await query<OrderRow>(
      `SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`,
    );
    return result.rows.map(mapOrderRow);
  },

  async listAllEnquiries(): Promise<AdminEnquiryItem[]> {
    const result = await query<{
      id: string;
      user_id: string | null;
      name: string;
      phone: string;
      email: string | null;
      service: string;
      quantity: number | null;
      message: string;
      status: string;
      created_at: Date | string;
    }>(`SELECT id, user_id, name, phone, email, service, quantity, message, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 100`);

    return result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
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

  async listOrdersByUserId(userId: string): Promise<StoredOrder[]> {
    const result = await query<OrderRow>(
      `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId],
    );
    return result.rows.map(mapOrderRow);
  },

  async findOrderByIdAndUser(id: string, userId: string): Promise<StoredOrder | null> {
    const result = await query<OrderRow>(
      `SELECT * FROM orders WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [id, userId],
    );
    const row = result.rows[0];
    return row ? mapOrderRow(row) : null;
  },

  async updateOrderStatus(id, patch): Promise<StoredOrder | null> {
    const result = await query<OrderRow>(
      `
      UPDATE orders
      SET
        status = $2,
        tracking_code = COALESCE($3, tracking_code),
        admin_notes = COALESCE($4, admin_notes),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id, patch.status, patch.trackingCode ?? null, patch.adminNotes ?? null],
    );
    const row = result.rows[0];
    return row ? mapOrderRow(row) : null;
  },

  async confirmOrderByCustomer(id: string, userId: string): Promise<StoredOrder | null> {
    const result = await query<OrderRow>(
      `
      UPDATE orders
      SET status = 'confirmed', updated_at = NOW()
      WHERE id = $1 AND user_id = $2 AND status = 'quoted'
      RETURNING *
      `,
      [id, userId],
    );
    const row = result.rows[0];
    return row ? mapOrderRow(row) : null;
  },
};
