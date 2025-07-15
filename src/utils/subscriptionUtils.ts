import type { Subscription } from '../types/subscription';

/**
 * Format price with currency
 */
export function formatPrice(amount: number, currency: string): string {
  const formatter = new Intl.NumberFormat(navigator.language, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  });
  
  // Convert from minor units (cents) to major units
  return formatter.format(amount / 100);
}

/**
 * Format price with period
 */
export function formatPriceWithPeriod(amount: number, currency: string, period: Subscription['period']): string {
  const price = formatPrice(amount, currency);
  
  const periodAbbr = {
    daily: '/day',
    weekly: '/wk',
    monthly: '/mo',
    yearly: '/yr'
  };
  
  return `${price} ${periodAbbr[period]}`;
}

/**
 * Calculate days until renewal
 */
export function getDaysUntilRenewal(renewsOn: string): number {
  const renewalDate = new Date(renewsOn);
  const today = new Date();
  
  // Reset time to start of day for accurate comparison
  renewalDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = renewalDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Format days until renewal as human-readable string
 */
export function formatDaysUntilRenewal(renewsOn: string): string {
  const days = getDaysUntilRenewal(renewsOn);
  
  if (days < 0) {
    return `${Math.abs(days)} days overdue`;
  } else if (days === 0) {
    return 'Renews today';
  } else if (days === 1) {
    return 'Renews tomorrow';
  } else {
    return `${days} days left`;
  }
}

/**
 * Convert subscription price to monthly equivalent for comparison
 */
export function convertToMonthlyPrice(amount: number, period: Subscription['period']): number {
  const multipliers = {
    daily: 30.44, // Average days per month
    weekly: 4.33, // Average weeks per month
    monthly: 1,
    yearly: 1 / 12
  };
  
  return amount * multipliers[period];
}

/**
 * Calculate total monthly spending
 */
export function calculateMonthlyTotal(subscriptions: Subscription[]): number {
  return subscriptions.reduce((total, subscription) => {
    return total + convertToMonthlyPrice(subscription.price, subscription.period);
  }, 0);
}

/**
 * Calculate total yearly spending
 */
export function calculateYearlyTotal(subscriptions: Subscription[]): number {
  return calculateMonthlyTotal(subscriptions) * 12;
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Parse date from input field
 */
export function parseDateFromInput(dateString: string): Date {
  return new Date(dateString + 'T00:00:00.000Z');
}

/**
 * Get next renewal date based on current renewal date and period
 */
export function getNextRenewalDate(currentRenewalDate: string, period: Subscription['period']): string {
  const date = new Date(currentRenewalDate);
  
  switch (period) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  
  return formatDateForInput(date);
}

/**
 * Validate subscription form data
 */
export interface ValidationError {
  field: string;
  message: string;
}

export function validateSubscriptionData(data: {
  name: string;
  price: number;
  renewsOn: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!data.name.trim()) {
    errors.push({ field: 'name', message: 'Name is required' });
  }
  
  if (data.price < 0) {
    errors.push({ field: 'price', message: 'Price must be 0 or greater' });
  }
  
  const renewalDate = new Date(data.renewsOn);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (renewalDate < today) {
    errors.push({ field: 'renewsOn', message: 'Renewal date must be today or in the future' });
  }
  
  return errors;
}
