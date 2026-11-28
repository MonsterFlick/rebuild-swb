import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const orderStatusEnum = pgEnum('order_status', [
  'PENDING',
  'PAID',
  'FAILED',
  'REFUNDED',
]);

export const entitlementSourceEnum = pgEnum('entitlement_source', [
  'FREE_CLAIM',
  'PURCHASE',
]);

export const inquiryStatusEnum = pgEnum('inquiry_status', [
  'NEW',
  'REVIEWED',
  'ARCHIVED',
]);

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(), // Matches Supabase auth.users.id
  email: text('email').notNull(),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    status: orderStatusEnum('status').default('PENDING').notNull(),
    currency: text('currency').default('INR').notNull(),
    amountPaise: integer('amount_paise').notNull(),
    paymentProvider: text('payment_provider').default('razorpay').notNull(),
    providerOrderId: text('provider_order_id'),
    providerPaymentId: text('provider_payment_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('orders_user_id_idx').on(table.userId),
    uniqueIndex('orders_provider_order_id_idx').on(table.providerOrderId),
  ]
);

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productSlug: text('product_slug').notNull(),
    productTitle: text('product_title').notNull(),
    unitPricePaise: integer('unit_price_paise').notNull(),
  },
  (table) => [index('order_items_order_id_idx').on(table.orderId)]
);

export const entitlements = pgTable(
  'entitlements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    productSlug: text('product_slug').notNull(),
    source: entitlementSourceEnum('source').notNull(),
    orderId: uuid('order_id').references(() => orders.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('entitlements_user_product_unique').on(table.userId, table.productSlug),
    index('entitlements_user_id_idx').on(table.userId),
  ]
);

export const downloadLogs = pgTable(
  'download_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    productSlug: text('product_slug').notNull(),
    assetKey: text('asset_key').notNull(),
    ipHash: text('ip_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('download_logs_user_id_idx').on(table.userId)]
);

export const inquiries = pgTable(
  'inquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    projectType: text('project_type').notNull(),
    budgetRange: text('budget_range').notNull(),
    timeline: text('timeline').notNull(),
    brief: text('brief').notNull(),
    ipHash: text('ip_hash').notNull(),
    status: inquiryStatusEnum('status').default('NEW').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('inquiries_ip_created_idx').on(table.ipHash, table.createdAt)]
);
