import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createSubscription, getAllSubscriptions, deleteSubscription } from '../services/subscriptionService'
import type { SubscriptionFormData } from '../types/subscription'

// Mock localforage for testing
import localforage from 'localforage'

// Simple in-memory store for testing
const mockStore = new Map()
const mockMetaStore = new Map()

beforeEach(() => {
  // Clear the mock stores before each test
  mockStore.clear()
  mockMetaStore.clear()
  
  // Mock localforage methods
  vi.spyOn(localforage, 'setItem').mockImplementation(async (key: string, value: unknown) => {
    mockStore.set(key, value)
    return value
  })
  
  vi.spyOn(localforage, 'getItem').mockImplementation(async (key: string) => {
    return mockStore.get(key) || null
  })

  // Mock the meta store instance
  const mockMetaStoreInstance = {
    setItem: vi.fn().mockImplementation(async (key: string, value: unknown) => {
      mockMetaStore.set(key, value)
      return value
    }),
    getItem: vi.fn().mockImplementation(async (key: string) => {
      return mockMetaStore.get(key) || null
    })
  } as Partial<typeof localforage>
  
  vi.spyOn(localforage, 'createInstance').mockReturnValue(mockMetaStoreInstance as typeof localforage)
})

describe('Subscription Service', () => {
  it('should create a new subscription with renewal date', async () => {
    const subscriptionData: SubscriptionFormData = {
      name: 'Netflix',
      price: 999, // €9.99 in cents
      currency: 'EUR',
      period: 'monthly',
      renewsOn: '2025-08-15',
      category: 'Streaming'
    }

    const subscription = await createSubscription(subscriptionData)

    expect(subscription.id).toBeDefined()
    expect(subscription.name).toBe('Netflix')
    expect(subscription.price).toBe(999)
    expect(subscription.currency).toBe('EUR')
    expect(subscription.period).toBe('monthly')
    expect(subscription.renewsOn).toBe('2025-08-15')
    expect(subscription.startDate).toBe('2025-07-15') // Calculated from renewsOn
    expect(subscription.category).toBe('Streaming')
    expect(subscription.createdAt).toBeDefined()
    expect(subscription.updatedAt).toBeDefined()
  })

  it('should create a new subscription with start date', async () => {
    const subscriptionData: SubscriptionFormData = {
      name: 'Apple Music',
      price: 999,
      currency: 'EUR',
      period: 'monthly',
      startDate: '2025-07-15',
      category: 'Music'
    }

    const subscription = await createSubscription(subscriptionData)

    expect(subscription.startDate).toBe('2025-07-15')
    expect(subscription.renewsOn).toBe('2025-08-15') // Calculated from startDate
  })

  it('should retrieve all subscriptions', async () => {
    const subscriptionData: SubscriptionFormData = {
      name: 'Spotify',
      price: 499, // €4.99 in cents
      currency: 'EUR',
      period: 'monthly',
      renewsOn: '2025-08-10'
    }

    await createSubscription(subscriptionData)
    const subscriptions = await getAllSubscriptions()

    expect(subscriptions).toHaveLength(1)
    expect(subscriptions[0].name).toBe('Spotify')
  })

  it('should delete a subscription', async () => {
    const subscriptionData: SubscriptionFormData = {
      name: 'YouTube Premium',
      price: 1199, // €11.99 in cents
      currency: 'EUR',
      period: 'monthly',
      renewsOn: '2025-08-20'
    }

    const subscription = await createSubscription(subscriptionData)
    await deleteSubscription(subscription.id)
    
    const subscriptions = await getAllSubscriptions()
    expect(subscriptions).toHaveLength(0)
  })
})
