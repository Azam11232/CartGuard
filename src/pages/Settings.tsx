import { useState } from 'react'
import { Database, RotateCcw, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { money } from '@/lib/format'
import { paymentService } from '@/services/payment'
import { RIALO_INTEGRATION_STATUS } from '@/integrations/rialo'
import { useStore } from '@/store/AppStore'
import { Stagger, StaggerItem } from '@/components/ui/motion'
import { Button, Card, DemoTag, Modal, Notice, PageHeader, SectionTitle } from '@/components/ui/primitives'

const MIN_LIMIT = 500
const MAX_LIMIT = 200000
const PRESETS = [3000, 10000, 20000, 50000]

export default function Settings() {
  const { state, actions } = useStore()
  const [name, setName] = useState(state.settings.displayName)
  const [limit, setLimit] = useState(String(state.settings.spendingLimit))
  const [confirm, setConfirm] = useState<'sample' | 'fresh' | null>(null)

  // Re-sync the drafts when settings change elsewhere (for example after a data reset).
  const [synced, setSynced] = useState(state.settings)
  if (synced !== state.settings) {
    setSynced(state.settings)
    setName(state.settings.displayName)
    setLimit(String(state.settings.spendingLimit))
  }

  const limitValue = Number(limit.replace(/,/g, ''))
  const limitError =
    !limit.trim() || !Number.isFinite(limitValue)
      ? 'Enter a valid amount.'
      : limitValue < MIN_LIMIT || limitValue > MAX_LIMIT
        ? `Choose between ${money(MIN_LIMIT)} and ${money(MAX_LIMIT)}.`
        : null
  const nameError = null as string | null
  const dirty = name.trim() !== state.settings.displayName || limitValue !== state.settings.spendingLimit

  const save = () => {
    if (limitError || nameError) return
    actions.updateSettings({ displayName: name.trim().slice(0, 30), spendingLimit: Math.round(limitValue) })
  }

  return (
    <div>
      <PageHeader eyebrow="Settings" title="Settings" subtitle="Control how much a single purchase can cost and manage your demo data." />

      <Stagger className="grid gap-8 lg:grid-cols-2">
        <StaggerItem>
        <Card className="p-6">
          <SectionTitle title="Profile and spending limit" hint="Purchases above your limit are blocked at approval" />
          <div className="space-y-5">
            <div>
              <label htmlFor="s-name" className="eyebrow mb-2 block">
                Display name <span className="font-medium normal-case tracking-normal text-ink-3">(optional)</span>
              </label>
              <input id="s-name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="How should we greet you?" className="neu-input" aria-invalid={!!nameError} />
              {nameError && <p className="mt-1.5 text-sm text-danger-ink">{nameError}</p>}
            </div>
            <div>
              <label htmlFor="s-limit" className="eyebrow mb-2 block">
                Approved spending limit per purchase
              </label>
              <input id="s-limit" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d,]/g, ''))} className="neu-input tnum" aria-invalid={!!limitError} aria-describedby="s-limit-help" />
              <p id="s-limit-help" className={`mt-1.5 text-sm ${limitError ? 'text-danger-ink' : 'text-ink-3'}`}>
                {limitError ?? 'Any purchase above this amount is blocked at approval.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {PRESETS.map((p) => (
                  <button key={p} type="button" className="neu-chip" aria-pressed={limitValue === p} onClick={() => setLimit(String(p))}>
                    {money(p)}
                  </button>
                ))}
              </div>
            </div>
            <Button variant="primary" icon={Save} disabled={!dirty || !!limitError || !!nameError} onClick={save}>
              Save changes
            </Button>
          </div>
        </Card>
        </StaggerItem>

        <StaggerItem className="space-y-8">
          <Card className="p-6">
            <SectionTitle title="Payment protection" action={<DemoTag />} />
            <div className="neu-well-sm space-y-3 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-ink-3">Active service</span>
                <span className="font-semibold text-ink">{paymentService.label}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-3">Mode</span>
                <span className="font-semibold uppercase text-ink">{paymentService.mode}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-3">Rialo integration</span>
                <span className="font-semibold text-ink">{RIALO_INTEGRATION_STATUS === 'not-implemented' ? 'Not connected' : 'Connected'}</span>
              </div>
            </div>
            <Notice icon={ShieldCheck} className="mt-4">
              <span className="text-ink-3">Payments are simulated in your browser. A future Rialo integration can replace this service without changing the shopping flow.</span>
            </Notice>
          </Card>

          <Card className="p-6">
            <SectionTitle title="Demo data" hint="Stored only in this browser" />
            <div className="flex flex-col gap-3">
              <Button icon={RotateCcw} onClick={() => setConfirm('sample')}>
                Restore sample data
              </Button>
              <Button variant="danger" icon={Trash2} onClick={() => setConfirm('fresh')}>
                Start with a clean slate
              </Button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-[13px] text-ink-3">
              <Database className="h-4 w-4" aria-hidden />
              Your cart, approvals, orders and history persist across reloads.
            </p>
          </Card>
        </StaggerItem>
      </Stagger>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'sample' ? 'Restore sample data?' : 'Start with a clean slate?'}
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Keep my data</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (confirm === 'sample') actions.resetToSample()
                else actions.startFresh()
                setConfirm(null)
              }}
            >
              {confirm === 'sample' ? 'Restore' : 'Clear everything'}
            </Button>
          </>
        }
      >
        {confirm === 'sample'
          ? 'This replaces your current demo cart, approvals, orders and history with the sample data.'
          : 'This removes all demo orders, approvals, cart items and history, and resets your demo balance.'}
      </Modal>
    </div>
  )
}
