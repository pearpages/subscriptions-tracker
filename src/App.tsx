import { useState } from 'react'
import type { Subscription } from './types/subscription'
import { useSubscriptions } from './hooks/useSubscriptions'
import { SubscriptionCard } from './components/SubscriptionCard'
import { SubscriptionForm } from './components/SubscriptionForm'
import { ConfirmDialog } from './components/ConfirmDialog'
import { calculateMonthlyTotal, formatPrice } from './utils/subscriptionUtils'
import './App.css'

function App() {
  const { subscriptions, loading, error, addSubscription, editSubscription, removeSubscription } = useSubscriptions()
  
  const [showForm, setShowForm] = useState(false)
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<{ subscription: Subscription } | null>(null)

  const monthlyTotal = calculateMonthlyTotal(subscriptions)

  const handleAddClick = () => {
    setEditingSubscription(null)
    setShowForm(true)
  }

  const handleEditClick = (subscription: Subscription) => {
    setEditingSubscription(subscription)
    setShowForm(true)
  }

  const handleDeleteClick = (subscription: Subscription) => {
    setDeleteConfirm({ subscription })
  }

  const handleFormSubmit = async (data: import('./types/subscription').SubscriptionFormData) => {
    if (editingSubscription) {
      await editSubscription(editingSubscription.id, data)
    } else {
      await addSubscription(data)
    }
    setShowForm(false)
    setEditingSubscription(null)
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setEditingSubscription(null)
  }

  const handleDeleteConfirm = async () => {
    if (deleteConfirm) {
      try {
        await removeSubscription(deleteConfirm.subscription.id)
        setDeleteConfirm(null)
      } catch (error) {
        console.error('Failed to delete subscription:', error)
        // Could add toast notification here
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm(null)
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
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Subscriptions Tracker</h1>
        <p>Track your recurring subscriptions</p>
        {subscriptions.length > 0 && (
          <div className="monthly-total">
            <span className="total-label">Monthly Total:</span>
            <span className="total-amount">{formatPrice(monthlyTotal, 'EUR')}</span>
          </div>
        )}
      </header>

      <main className="app-main">
        <div className="container">
          {subscriptions.length === 0 ? (
            <div className="empty-state">
              <h2>No subscriptions yet</h2>
              <p>Add your first subscription to get started tracking your recurring expenses</p>
              <button className="primary-button" onClick={handleAddClick}>
                Add Subscription
              </button>
            </div>
          ) : (
            <div className="subscriptions-grid">
              {subscriptions.map((subscription) => (
                <SubscriptionCard
                  key={subscription.id}
                  subscription={subscription}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <button className="fab" onClick={handleAddClick} aria-label="Add subscription">
        +
      </button>

      {showForm && (
        <SubscriptionForm
          subscription={editingSubscription || undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          isEditing={!!editingSubscription}
        />
      )}

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        title="Delete Subscription"
        message={`Are you sure you want to delete "${deleteConfirm?.subscription.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  )
}

export default App
