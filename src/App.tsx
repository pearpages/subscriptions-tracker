import { useState, useEffect } from 'react'
import type { Subscription } from './types/subscription'
import { getAllSubscriptions } from './services/subscriptionService'
import { formatPriceWithPeriod, formatDaysUntilRenewal } from './utils/subscriptionUtils'
import './App.css'

function App() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadSubscriptions()
  }, [])

  const loadSubscriptions = async () => {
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
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading subscriptions...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">{error}</div>
        <button onClick={loadSubscriptions}>Retry</button>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Control de Subscripciones</h1>
        <p>Track your recurring subscriptions</p>
      </header>

      <main className="app-main">
        <div className="container">
          {subscriptions.length === 0 ? (
            <div className="empty-state">
              <h2>No subscriptions yet</h2>
              <p>Add your first subscription to get started</p>
              <button className="primary-button">Add Subscription</button>
            </div>
          ) : (
            <div className="subscriptions-grid">
              {subscriptions.map((subscription) => (
                <div key={subscription.id} className="subscription-card">
                  <div className="subscription-header">
                    <h3>{subscription.name}</h3>
                    {subscription.category && (
                      <span className="category-badge">{subscription.category}</span>
                    )}
                  </div>
                  <div className="subscription-price">
                    {formatPriceWithPeriod(subscription.price, subscription.currency, subscription.period)}
                  </div>
                  <div className="subscription-renewal">
                    {formatDaysUntilRenewal(subscription.renewsOn)}
                  </div>
                  {subscription.notes && (
                    <div className="subscription-notes">{subscription.notes}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <button className="fab" aria-label="Add subscription">
        +
      </button>
    </div>
  )
}

export default App
