import { useState, useEffect } from 'react'
import type { Subscription, SubscriptionFormData } from '../types/subscription'
import { SUBSCRIPTION_CATEGORIES } from '../types/subscription'
import { validateSubscriptionData, formatDateForInput, calculateRenewalDate, calculateStartDate } from '../utils/subscriptionUtils'
import styles from './SubscriptionForm.module.css'

interface SubscriptionFormProps {
  subscription?: Subscription
  onSubmit: (data: SubscriptionFormData) => Promise<void>
  onCancel: () => void
  isEditing?: boolean
}

export function SubscriptionForm({ subscription, onSubmit, onCancel, isEditing = false }: SubscriptionFormProps) {
  const [formData, setFormData] = useState<SubscriptionFormData>({
    name: '',
    price: 0,
    currency: 'EUR',
    period: 'monthly',
    startDate: undefined,
    renewsOn: formatDateForInput(new Date()),
    category: '',
    notes: ''
  })
  
  const [dateMode, setDateMode] = useState<'renewal' | 'start'>('renewal') // Which date field to show
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (subscription) {
      setFormData({
        name: subscription.name,
        price: subscription.price,
        currency: subscription.currency,
        period: subscription.period,
        startDate: subscription.startDate,
        renewsOn: subscription.renewsOn,
        category: subscription.category || '',
        notes: subscription.notes || ''
      })
      // Set date mode based on which date is available
      if (subscription.startDate && !subscription.renewsOn) {
        setDateMode('start')
      } else {
        setDateMode('renewal')
      }
    }
  }, [subscription])

  const handleInputChange = (field: keyof SubscriptionFormData, value: string | number) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value }
      
      // Auto-calculate the other date when period or one date changes
      if (field === 'period' || field === 'startDate' || field === 'renewsOn') {
        if (field === 'startDate' && value && typeof value === 'string') {
          // Calculate renewsOn from startDate
          newData.renewsOn = calculateRenewalDate(value, newData.period)
        } else if (field === 'renewsOn' && value && typeof value === 'string') {
          // Calculate startDate from renewsOn
          newData.startDate = calculateStartDate(value, newData.period)
        } else if (field === 'period') {
          // Recalculate based on available date
          if (newData.startDate) {
            newData.renewsOn = calculateRenewalDate(newData.startDate, newData.period)
          } else if (newData.renewsOn) {
            newData.startDate = calculateStartDate(newData.renewsOn, newData.period)
          }
        }
      }
      
      return newData
    })
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleDateModeChange = (mode: 'renewal' | 'start') => {
    setDateMode(mode)
    
    // Clear the non-primary date field to let the system calculate it
    if (mode === 'renewal') {
      setFormData(prev => ({ ...prev, startDate: undefined }))
    } else {
      setFormData(prev => ({ ...prev, renewsOn: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Convert price from euros to cents
    const priceInCents = Math.round(formData.price * 100)
    
    const dataToValidate = {
      ...formData,
      price: priceInCents
    }
    
    const validationErrors = validateSubscriptionData(dataToValidate)
    
    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {}
      validationErrors.forEach(error => {
        errorMap[error.field] = error.message
      })
      setErrors(errorMap)
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        ...formData,
        price: priceInCents
      })
    } catch (error) {
      console.error('Error submitting form:', error)
      setErrors({ submit: 'Failed to save subscription. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>{isEditing ? 'Edit Subscription' : 'Add New Subscription'}</h2>
          <button 
            type="button" 
            className={styles.closeButton}
            onClick={onCancel}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="name" className={styles.label}>
              Name *
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
              placeholder="e.g., Netflix, Spotify"
              required
            />
            {errors.name && <span className={styles.error}>{errors.name}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="price" className={styles.label}>
                Price (€) *
              </label>
              <input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                className={`${styles.input} ${errors.price ? styles.inputError : ''}`}
                placeholder="9.99"
                required
              />
              {errors.price && <span className={styles.error}>{errors.price}</span>}
            </div>

            <div className={styles.field}>
              <label htmlFor="period" className={styles.label}>
                Billing Period *
              </label>
              <select
                id="period"
                value={formData.period}
                onChange={(e) => handleInputChange('period', e.target.value)}
                className={styles.select}
                required
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Date *
            </label>
            <div className={styles.dateMode}>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="dateMode"
                    value="renewal"
                    checked={dateMode === 'renewal'}
                    onChange={() => handleDateModeChange('renewal')}
                    className={styles.radio}
                  />
                  I know the next renewal date
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="dateMode"
                    value="start"
                    checked={dateMode === 'start'}
                    onChange={() => handleDateModeChange('start')}
                    className={styles.radio}
                  />
                  I know when it started
                </label>
              </div>
            </div>
            
            {dateMode === 'renewal' ? (
              <div className={styles.dateField}>
                <label htmlFor="renewsOn" className={styles.subLabel}>
                  Next Renewal Date
                </label>
                <input
                  id="renewsOn"
                  type="date"
                  value={formData.renewsOn || ''}
                  onChange={(e) => handleInputChange('renewsOn', e.target.value)}
                  className={`${styles.input} ${errors.renewsOn ? styles.inputError : ''}`}
                  required
                />
                {formData.startDate && (
                  <div className={styles.calculatedDate}>
                    Started: {new Date(formData.startDate).toLocaleDateString()}
                  </div>
                )}
              </div>
            ) : (
              <div className={styles.dateField}>
                <label htmlFor="startDate" className={styles.subLabel}>
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={formData.startDate || ''}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className={`${styles.input} ${errors.startDate ? styles.inputError : ''}`}
                  required
                />
                {formData.renewsOn && (
                  <div className={styles.calculatedDate}>
                    Next renewal: {new Date(formData.renewsOn).toLocaleDateString()}
                  </div>
                )}
              </div>
            )}
            
            {(errors.renewsOn || errors.startDate || errors.date) && (
              <span className={styles.error}>
                {errors.renewsOn || errors.startDate || errors.date}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="category" className={styles.label}>
              Category
            </label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              className={styles.select}
            >
              <option value="">Select a category</option>
              {SUBSCRIPTION_CATEGORIES.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="notes" className={styles.label}>
              Notes
            </label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className={styles.textarea}
              placeholder="Optional notes about this subscription"
              rows={3}
            />
          </div>

          {errors.submit && (
            <div className={styles.submitError}>
              {errors.submit}
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={onCancel}
              className={styles.cancelButton}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Add Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
