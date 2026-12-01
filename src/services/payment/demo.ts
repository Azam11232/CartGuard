import type { PaymentReceipt, PaymentRequest, PaymentService } from './types'

const PREFIX = { reserve: 'RSV', release: 'REL', refund: 'RFD' } as const

/** Deterministic-looking demo reference such as DEMO-RSV-7F3K2A. */
export function demoReference(kind: PaymentReceipt['kind'], orderId: string, at: number): string {
  const seed = `${orderId}:${kind}:${at}`
  let h = 7
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return `DEMO-${PREFIX[kind]}-${h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6)}`
}

export function makeDemoReceipt(kind: PaymentReceipt['kind'], req: PaymentRequest, at = Date.now()): PaymentReceipt {
  return { reference: demoReference(kind, req.orderId, at), kind, amount: req.amount, at, mode: 'demo' }
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Simulated payment protection. No money moves, no gateway is called and
 * nothing is written to any blockchain. Delays exist only so the UI can
 * show realistic progress states.
 */
export class DemoPaymentService implements PaymentService {
  readonly mode = 'demo' as const
  readonly label = 'Demo payment protection'

  constructor(private readonly latencyMs = 700) {}

  async reserve(req: PaymentRequest): Promise<PaymentReceipt> {
    await wait(this.latencyMs)
    return makeDemoReceipt('reserve', req)
  }

  async release(req: PaymentRequest): Promise<PaymentReceipt> {
    await wait(this.latencyMs * 0.8)
    return makeDemoReceipt('release', req)
  }

  async refund(req: PaymentRequest): Promise<PaymentReceipt> {
    await wait(this.latencyMs * 1.6)
    return makeDemoReceipt('refund', req)
  }
}
