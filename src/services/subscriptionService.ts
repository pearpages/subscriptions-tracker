import localforage from 'localforage';
import type { Subscription, SubscriptionFormData } from '../types/subscription';
import { calculateRenewalDate, calculateStartDate } from '../utils/subscriptionUtils';

// Configure localforage
localforage.config({
  name: 'SubscriptionTracker',
  storeName: 'subscriptions',
  description: 'Local storage for subscription data'
});

// Meta store for schema versioning
const metaStore = localforage.createInstance({
  name: 'SubscriptionTracker',
  storeName: 'meta',
  description: 'Metadata and schema version'
});

const CURRENT_SCHEMA_VERSION = 1;
const SUBSCRIPTIONS_KEY = 'subscriptions';
const SCHEMA_VERSION_KEY = 'schemaVersion';

/**
 * Generate a UUID v4
 */
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Get current ISO timestamp
 */
function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Initialize storage and handle migrations
 */
async function initializeStorage(): Promise<void> {
  try {
    const storedVersion = await metaStore.getItem<number>(SCHEMA_VERSION_KEY);
    
    if (storedVersion === null) {
      // First time setup
      await metaStore.setItem(SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VERSION);
      await localforage.setItem(SUBSCRIPTIONS_KEY, []);
    } else if (storedVersion < CURRENT_SCHEMA_VERSION) {
      // Run migrations here when needed
      await runMigrations(storedVersion, CURRENT_SCHEMA_VERSION);
      await metaStore.setItem(SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VERSION);
    }
  } catch (error) {
    console.error('Failed to initialize storage:', error);
    throw new Error('Storage initialization failed');
  }
}

/**
 * Run schema migrations
 */
async function runMigrations(fromVersion: number, toVersion: number): Promise<void> {
  console.log(`Running migrations from version ${fromVersion} to ${toVersion}`);
  // Migration logic will be added here when schema changes are needed
}

/**
 * Get all subscriptions
 */
export async function getAllSubscriptions(): Promise<Subscription[]> {
  try {
    await initializeStorage();
    const subscriptions = await localforage.getItem<Subscription[]>(SUBSCRIPTIONS_KEY);
    return subscriptions || [];
  } catch (error) {
    console.error('Failed to get subscriptions:', error);
    throw new Error('Failed to retrieve subscriptions');
  }
}

/**
 * Get subscription by ID
 */
export async function getSubscriptionById(id: string): Promise<Subscription | null> {
  try {
    const subscriptions = await getAllSubscriptions();
    return subscriptions.find(sub => sub.id === id) || null;
  } catch (error) {
    console.error('Failed to get subscription by ID:', error);
    throw new Error('Failed to retrieve subscription');
  }
}

/**
 * Create a new subscription
 */
export async function createSubscription(data: SubscriptionFormData): Promise<Subscription> {
  try {
    const subscriptions = await getAllSubscriptions();
    const now = getCurrentTimestamp();
    
    // Handle date logic: ensure both startDate and renewsOn are populated
    let startDate = data.startDate;
    let renewsOn = data.renewsOn;
    
    if (!startDate && renewsOn) {
      // Calculate startDate from renewsOn
      startDate = calculateStartDate(renewsOn, data.period);
    } else if (startDate && !renewsOn) {
      // Calculate renewsOn from startDate
      renewsOn = calculateRenewalDate(startDate, data.period);
    } else if (!startDate && !renewsOn) {
      // This should be caught by validation, but provide fallback
      throw new Error('Either start date or renewal date must be provided');
    }
    
    const newSubscription: Subscription = {
      id: generateId(),
      name: data.name,
      price: data.price,
      currency: data.currency,
      period: data.period,
      startDate,
      renewsOn,
      category: data.category,
      notes: data.notes,
      createdAt: now,
      updatedAt: now
    };
    
    subscriptions.push(newSubscription);
    await localforage.setItem(SUBSCRIPTIONS_KEY, subscriptions);
    
    return newSubscription;
  } catch (error) {
    console.error('Failed to create subscription:', error);
    throw new Error('Failed to create subscription');
  }
}

/**
 * Update an existing subscription
 */
export async function updateSubscription(id: string, data: Partial<SubscriptionFormData>): Promise<Subscription> {
  try {
    const subscriptions = await getAllSubscriptions();
    const index = subscriptions.findIndex(sub => sub.id === id);
    
    if (index === -1) {
      throw new Error('Subscription not found');
    }
    
    const existing = subscriptions[index];
    
    // Handle date logic if period or dates are being updated
    let startDate = data.startDate ?? existing.startDate;
    let renewsOn = data.renewsOn ?? existing.renewsOn;
    const period = data.period ?? existing.period;
    
    // If period changed, recalculate the missing date
    if (data.period && data.period !== existing.period) {
      if (startDate && !data.renewsOn) {
        renewsOn = calculateRenewalDate(startDate, period);
      } else if (renewsOn && !data.startDate) {
        startDate = calculateStartDate(renewsOn, period);
      }
    }
    
    // If only one date is provided, calculate the other
    if (data.startDate && !data.renewsOn && !renewsOn) {
      renewsOn = calculateRenewalDate(data.startDate, period);
    } else if (data.renewsOn && !data.startDate && !startDate) {
      startDate = calculateStartDate(data.renewsOn, period);
    }
    
    const updatedSubscription: Subscription = {
      ...existing,
      ...data,
      startDate,
      renewsOn,
      period,
      updatedAt: getCurrentTimestamp()
    };
    
    subscriptions[index] = updatedSubscription;
    await localforage.setItem(SUBSCRIPTIONS_KEY, subscriptions);
    
    return updatedSubscription;
  } catch (error) {
    console.error('Failed to update subscription:', error);
    throw new Error('Failed to update subscription');
  }
}

/**
 * Delete a subscription
 */
export async function deleteSubscription(id: string): Promise<void> {
  try {
    const subscriptions = await getAllSubscriptions();
    const filteredSubscriptions = subscriptions.filter(sub => sub.id !== id);
    
    if (filteredSubscriptions.length === subscriptions.length) {
      throw new Error('Subscription not found');
    }
    
    await localforage.setItem(SUBSCRIPTIONS_KEY, filteredSubscriptions);
  } catch (error) {
    console.error('Failed to delete subscription:', error);
    throw new Error('Failed to delete subscription');
  }
}

/**
 * Export all subscriptions as JSON
 */
export async function exportSubscriptions(): Promise<string> {
  try {
    const subscriptions = await getAllSubscriptions();
    return JSON.stringify(subscriptions, null, 2);
  } catch (error) {
    console.error('Failed to export subscriptions:', error);
    throw new Error('Failed to export subscriptions');
  }
}

/**
 * Import subscriptions from JSON
 */
export async function importSubscriptions(jsonData: string): Promise<void> {
  try {
    const importedSubscriptions = JSON.parse(jsonData) as Subscription[];
    
    // Validate the imported data
    if (!Array.isArray(importedSubscriptions)) {
      throw new Error('Invalid data format');
    }
    
    // Merge with existing subscriptions (avoid duplicates by ID)
    const existingSubscriptions = await getAllSubscriptions();
    const existingIds = new Set(existingSubscriptions.map(sub => sub.id));
    
    const newSubscriptions = importedSubscriptions.filter(sub => !existingIds.has(sub.id));
    const allSubscriptions = [...existingSubscriptions, ...newSubscriptions];
    
    await localforage.setItem(SUBSCRIPTIONS_KEY, allSubscriptions);
  } catch (error) {
    console.error('Failed to import subscriptions:', error);
    throw new Error('Failed to import subscriptions');
  }
}
