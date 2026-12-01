/**
 * Future Rialo integration boundary.
 *
 * Nothing here talks to a network. No endpoints, contracts or addresses are
 * defined because none have been provided for this project. When Rialo
 * integration details are available, implement `PaymentService` in this
 * folder and return it from `createPaymentService()` in
 * `src/services/payment/index.ts`. The UI, cart, approvals and order
 * logic do not need to change.
 */
import type { PaymentReceipt, PaymentRequest, PaymentService } from '@/services/payment/types'

export const RIALO_INTEGRATION_STATUS = 'not-implemented' as const

export class RialoIntegrationNotAvailableError extends Error {
  constructor() {
    super('The Rialo payment integration has not been built yet. CartGuard is running in demo mode.')
    this.name = 'RialoIntegrationNotAvailableError'
  }
}

/** Placeholder that documents the contract a real implementation must satisfy. */
export class RialoPaymentService implements PaymentService {
  readonly mode = 'demo' as const
  readonly label = 'Rialo (not connected)'

  reserve(_req: PaymentRequest): Promise<PaymentReceipt> {
    return Promise.reject(new RialoIntegrationNotAvailableError())
  }

  release(_req: PaymentRequest): Promise<PaymentReceipt> {
    return Promise.reject(new RialoIntegrationNotAvailableError())
  }

  refund(_req: PaymentRequest): Promise<PaymentReceipt> {
    return Promise.reject(new RialoIntegrationNotAvailableError())
  }
}
