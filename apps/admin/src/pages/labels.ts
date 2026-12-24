import type { OrderStatus } from '@raff/core/orders'
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'بانتظار الدفع', paid: 'مدفوع', cod_pending: 'الدفع عند الاستلام', cancelled: 'ملغي',
}
