/**
 * Core subscription data model
 */
export interface Subscription {
  id: string;            // UUID v4
  name: string;          // "Netflix", "iCloud+", etc.
  price: number;         // stored in minor units (e.g., cents)
  currency: string;      // ISO 4217, default comes from locale
  period: 'daily' | 'weekly' | 'monthly' | 'yearly'; // billing cadence
  startDate?: string;    // ISO 8601 date (YYYY-MM-DD) - when subscription started
  renewsOn?: string;     // ISO 8601 date (YYYY-MM-DD) - next renewal date
  category?: string;     // "Streaming", "Utilities", etc.
  notes?: string;        // optional free‑text
  createdAt: string;     // ISO 8601 timestamp
  updatedAt: string;     // ISO 8601 timestamp
}

/**
 * Form data for creating/editing subscriptions
 */
export interface SubscriptionFormData {
  name: string;
  price: number;
  currency: string;
  period: Subscription['period'];
  startDate?: string;
  renewsOn?: string;
  category?: string;
  notes?: string;
}

/**
 * Filter options for subscription list
 */
export interface SubscriptionFilters {
  category?: string;
  period?: Subscription['period'];
  search?: string;
}

/**
 * Supported currencies (starting with EUR as specified)
 */
export const SUPPORTED_CURRENCIES = ['EUR'] as const;
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];

/**
 * Subscription categories
 */
export const SUBSCRIPTION_CATEGORIES = [
  'Streaming',
  'Software',
  'Utilities',
  'News & Media',
  'Health & Fitness',
  'Education',
  'Gaming',
  'Other'
] as const;
export type SubscriptionCategory = typeof SUBSCRIPTION_CATEGORIES[number];
