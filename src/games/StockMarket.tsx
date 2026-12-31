import { useMemo, useState } from 'react'
import { ChunkButton } from '../components/ChunkButton'
import { V2_KEYS } from '../config'
import { readJson, writeJson } from '../lib/json'

const COMPANIES = [
  { id: 'aapl', name: 'Apple', price: 190, color: '#111827', mark: 'A' },
  { id: 'dis', name: 'Disney', price: 110, color: '#1d4ed8', mark: 'D' },
  { id: 'ntdo', name: 'Nintendo', price: 14, color: '#dc2626', mark: 'N' },
  { id: 'nke', name: 'Nike', price: 95, color: '#111827', mark: '✓' },
  { id: 'mcd', name: 'McDonald’s', price: 280, color: '#ca8a04', mark: 'M' },
  { id: 'cost', name: 'Costco', price: 720, color: '#b91c1c', mark: 'C' },
]

type Market = {
  cash: number
  shares: Record<string, number>
  day: number
  prices: Record<string, number>
  prev?: Record<string, number>
  history?: Record<string, number[]>
}

function seedHistory(prices: Record<string, number>) {
  return Object.fromEntries(COMPANIES.map((c) => {
    const p = prices[c.id] ?? c.price
    return [c.id, [Math.round(p * 0.96), Math.round(p * 1.02), Math.round(p * 0.99), p]]
  }))
}

function load(): Market {
  const raw = readJson<Market>(V2_KEYS.market, {
    cash: 1000,
    shares: {},
    day: 1,
    prices: Object.fromEntries(COMPANIES.map((c) => [c.id, c.price])),
  })
  return {
    ...raw,
    prev: raw.prev || { ...raw.prices },
    history: raw.history || seedHistory(raw.prices),
  }
}

export function StockMarket({ onDone }: { onDone: () => void }) {
  const [m, setM] = useState<Market>(load)
  const value = useMemo(() => COMPANIES.reduce((n, c) => n + (m.shares[c.id] || 0) * m.prices[c.id], 0), [m])
  const owned = COMPANIES.reduce((n, c) => n + (m.shares[c.id] || 0), 0)

  function save(next: Market) {
    writeJson(V2_KEYS.market, next)
    setM(next)
  }

  function buy(id: string) {
    const price = m.prices[id]
    if (m.cash < price) return
    save({ ...m, cash: m.cash - price, shares: { ...m.shares, [id]: (m.shares[id] || 0) + 1 } })
  }
  function sell(id: string) {
    if (!(m.shares[id] > 0)) return
    save({ ...m, cash: m.cash + m.prices[id], shares: { ...m.shares, [id]: m.shares[id] - 1 } })
  }
  function nextDay() {
    const prev = { ...m.prices }
    const prices = { ...m.prices }
    const history = { ...(m.history || seedHistory(m.prices)) }
    COMPANIES.forEach((c) => {
      const drift = (Math.random() - 0.45) * 0.08
      prices[c.id] = Math.max(2, Math.round(prices[c.id] * (1 + drift)))
      history[c.id] = [...(history[c.id] || [prev[c.id]]), prices[c.id]].slice(-8)
    })
    save({ ...m, day: m.day + 1, prices, prev, history })
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-stock-market>
      <div className="mx-auto w-[min(1100px,100%)]">
        <h1 className="text-3xl font-bold">Pretend stock market</h1>
        <p className="text-lg">Buying a share means you own a tiny piece of that company. Prices go up and down. Patience matters more than a lucky day. This is pretend money, not real cash.</p>
        <div className="portfolio-bar mt-4">
          <span data-market-cash>Cash ${m.cash}</span>
          <span>Shares ${Math.round(value)}</span>
          <span>Owned {owned}</span>
          <span>Day {m.day}</span>
          <span>Total ${Math.round(m.cash + value)}</span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-4">
          {COMPANIES.map((c) => {
            const price = m.prices[c.id]
            const prev = m.prev?.[c.id] ?? price
            const delta = price - prev
            const hist = m.history?.[c.id] || [price]
            return (
              <div key={c.id} className="rounded-2xl bg-white p-4 shadow" data-company={c.id}>
                <div className="flex items-center gap-3">
                  <span className="company-badge" style={{ background: c.color }}>{c.mark}</span>
                  <div className="text-xl font-bold">{c.name}</div>
                </div>
                <div className="mt-2 flex items-end justify-between">
                  <div className="text-2xl font-bold">${price}</div>
                  <span className={`change-pill ${delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'}`}>
                    {delta > 0 ? '+' : ''}{delta} today
                  </span>
                </div>
                <Sparkline values={hist} up={delta >= 0} />
                <div className="mt-1 text-sm font-semibold">You own {m.shares[c.id] || 0}</div>
                <div className="mt-3 flex gap-2">
                  <ChunkButton tone="green" onClick={() => buy(c.id)}>Buy</ChunkButton>
                  <ChunkButton tone="ghost" onClick={() => sell(c.id)}>Sell</ChunkButton>
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-6 flex gap-3">
          <ChunkButton tone="blue" data-next-day onClick={nextDay}>Next day</ChunkButton>
          <ChunkButton tone="gold" onClick={onDone}>Finish lesson</ChunkButton>
        </div>
      </div>
    </div>
  )
}

function Sparkline({ values, up }: { values: number[]; up: boolean }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? 0 : (i / (values.length - 1)) * 120
    const y = 28 - ((v - min) / span) * 24
    return `${x},${y}`
  }).join(' ')
  return (
    <svg className="mt-2 h-8 w-full" viewBox="0 0 120 32" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={up ? '#1f8a3c' : '#c24141'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
