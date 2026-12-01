/**
 * Payment service boundary.
 *
 * The application only ever talks to `PaymentService`. Today the demo
 * implementation simulates protection locally. A future integration can
 * implement this same interface without touching the UI, cart, approvals
 * or order logic.
 */
export type PaymentMode = 'demo'

export interface PaymentReceipt {
  /** Human-readable demo reference. Not a blockchain transaction hash. */
  reference: string
  kind: 'reserve' | 'release' | 'refund'
  amount: number
  at: number
  mode: PaymentMode
}

export interface PaymentRequest {
  orderId: string
  amount: number
}

export interface PaymentService {
  readonly mode: PaymentMode
  readonly label: string
  /** Hold funds for an approved order until delivery is confirmed. */
  reserve(req: PaymentRequest): Promise<PaymentReceipt>
  /** Release reserved funds to the merchant after confirmed delivery. */
  release(req: PaymentRequest): Promise<PaymentReceipt>
  /** Return reserved funds to the shopper after cancellation or failure. */
  refund(req: PaymentRequest): Promise<PaymentReceipt>
}
