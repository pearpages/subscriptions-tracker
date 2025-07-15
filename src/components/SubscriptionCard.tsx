import type { Subscription } from '../types/subscription'
import { formatPriceWithPeriod, formatDaysUntilRenewal, getDaysUntilRenewal } from '../utils/subscriptionUtils'
import styles from './SubscriptionCard.module.css'

interface SubscriptionCardProps {
  subscription: Subscription
  onEdit: (subscription: Subscription) => void
  onDelete: (subscription: Subscription) => void
}

export function SubscriptionCard({ subscription, onEdit, onDelete }: SubscriptionCardProps) {
  const daysUntilRenewal = getDaysUntilRenewal(subscription.renewsOn)
  const isOverdue = daysUntilRenewal < 0
  const isDueSoon = daysUntilRenewal <= 3 && daysUntilRenewal >= 0

  return (
    <div className={`${styles.card} ${isOverdue ? styles.overdue : ''} ${isDueSoon ? styles.dueSoon : ''}`}>
      <div className={styles.header}>
        <div className={styles.nameSection}>
          <h3 className={styles.name}>{subscription.name}</h3>
          {subscription.category && (
            <span className={styles.category}>{subscription.category}</span>
          )}
        </div>
        <div className={styles.actions}>
          <button
            onClick={() => onEdit(subscription)}
            className={styles.actionButton}
            aria-label={`Edit ${subscription.name}`}
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(subscription)}
            className={`${styles.actionButton} ${styles.deleteButton}`}
            aria-label={`Delete ${subscription.name}`}
          >
            🗑️
          </button>
        </div>
      </div>

      <div className={styles.price}>
        {formatPriceWithPeriod(subscription.price, subscription.currency, subscription.period)}
      </div>

      <div className={`${styles.renewal} ${isOverdue ? styles.overdueText : ''} ${isDueSoon ? styles.dueSoonText : ''}`}>
        {formatDaysUntilRenewal(subscription.renewsOn)}
      </div>

      {subscription.notes && (
        <div className={styles.notes}>
          {subscription.notes}
        </div>
      )}

      <div className={styles.metadata}>
        <span className={styles.renewalDate}>
          Renews: {new Date(subscription.renewsOn).toLocaleDateString()}
        </span>
      </div>
    </div>
  )
}
