import { useState, useEffect, useCallback } from 'react'
import type { Subscription, SubscriptionFormData } from '../types/subscription'
import { 
  getAllSubscriptions, 
  createSubscription, 
  updateSubscription, 
  deleteSubscription 
} from '../services/subscriptionService'

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSubscriptions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllSubscriptions()
      setSubscriptions(data)
    } catch (err) {
      setError('Failed to load subscriptions')
      console.error('Error loading subscriptions:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const addSubscription = useCallback(async (data: SubscriptionFormData): Promise<void> => {
    try {
      const newSubscription = await createSubscription(data)
      setSubscriptions(prev => [...prev, newSubscription])
    } catch (err) {
      console.error('Error creating subscription:', err)
      throw new Error('Failed to create subscription')
    }
  }, [])

  const editSubscription = useCallback(async (id: string, data: Partial<SubscriptionFormData>): Promise<void> => {
    try {
      const updatedSubscription = await updateSubscription(id, data)
      setSubscriptions(prev => 
        prev.map(sub => sub.id === id ? updatedSubscription : sub)
      )
    } catch (err) {
      console.error('Error updating subscription:', err)
      throw new Error('Failed to update subscription')
    }
  }, [])

  const removeSubscription = useCallback(async (id: string): Promise<void> => {
    try {
      await deleteSubscription(id)
      setSubscriptions(prev => prev.filter(sub => sub.id !== id))
    } catch (err) {
      console.error('Error deleting subscription:', err)
      throw new Error('Failed to delete subscription')
    }
  }, [])

  useEffect(() => {
    loadSubscriptions()
  }, [loadSubscriptions])

  return {
    subscriptions,
    loading,
    error,
    addSubscription,
    editSubscription,
    removeSubscription,
    reloadSubscriptions: loadSubscriptions
  }
}
