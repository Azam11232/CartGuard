import { DemoPaymentService } from './demo'
import type { PaymentService } from './types'

export type { PaymentReceipt, PaymentRequest, PaymentService } from './types'
export { makeDemoReceipt } from './demo'

/**
 * The single place the app chooses its payment implementation.
 * To plug in a future integration, return it here (see `src/integrations/rialo`).
 */
export function createPaymentService(): PaymentService {
  return new DemoPaymentService()
}

export const paymentService: PaymentService = createPaymentService()
