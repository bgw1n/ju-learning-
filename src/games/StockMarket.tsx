import { useMemo, useState } from 'react'
import { ChunkButton } from '../components/ChunkButton'
import { V2_KEYS } from '../config'
import { readJson, writeJson } from '../lib/json'

const COMPANIES = [
  { id: 'aapl', name: 'Apple', price: 190 },
  { id: 'dis', name: 'Disney', price: 110 },
  { id: 'ntdo', name: 'Nintendo', price: 14 },
  { id: 'nke', name: 'Nike', price: 95 },
  { id: 'mcd', name: 'McDonald’s', price: 280 },
  { id: 'cost', name: 'Costco', price: 720 },
]

type Market = { cash: number; shares: Record<string, number>; day: number; prices: Record<string, number> }

function load(): Market {
  return readJson<Market>(V2_KEYS.market, {
    cash: 1000,
    shares: {},
    day: 1,
    prices: Object.fromEntries(COMPANIES.map((c) => [c.id, c.price])),
  })
}

export function StockMarket({ onDone }: { onDone: () => void }) {
  const [m, setM] = useState<Market>(load)
  const value = useMemo(() => COMPANIES.reduce((n, c) => n + (m.shares[c.id] || 0) * m.prices[c.id], 0), [m])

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
    const prices = { ...m.prices }
    COMPANIES.forEach((c) => {
      const drift = (Math.random() - 0.45) * 0.08
      prices[c.id] = Math.max(2, Math.round(prices[c.id] * (1 + drift)))
    })
    save({ ...m, day: m.day + 1, prices })
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-stock-market>
      <div className="mx-auto w-[min(1100px,100%)]">
        <h1 className="text-3xl font-bold">Pretend stock market</h1>
        <p className="text-lg">Buying a share means you own a tiny piece of that company. Prices go up and down. Patience matters more than a lucky day. This is pretend money, not real cash.</p>
        <div className="mt-3 flex gap-4 text-xl font-bold">
          <span data-market-cash>Cash ${m.cash}</span>
          <span>Shares value ${Math.round(value)}</span>
          <span>Day {m.day}</span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-4">
          {COMPANIES.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white p-4 shadow" data-company={c.id}>
              <div className="text-xl font-bold">{c.name}</div>
              <div className="text-2xl">${m.prices[c.id]}</div>
              <div>You own {m.shares[c.id] || 0}</div>
              <div className="mt-3 flex gap-2">
                <ChunkButton tone="green" onClick={() => buy(c.id)}>Buy</ChunkButton>
                <ChunkButton tone="ghost" onClick={() => sell(c.id)}>Sell</ChunkButton>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-3">
          <ChunkButton tone="blue" data-next-day onClick={nextDay}>Next day</ChunkButton>
          <ChunkButton tone="gold" onClick={onDone}>Finish lesson</ChunkButton>
        </div>
      </div>
    </div>
  )
}
