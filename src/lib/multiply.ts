export type Fact = { a: number; op: string; b: number; answer: number; key: string }

export function addSubFacts(): Fact[] {
  const out: Fact[] = []
  for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) {
    if (a + b <= 18 && a + b >= 2) out.push({ a, op: '+', b, answer: a + b, key: a + '+' + b })
  }
  for (let b = 2; b <= 9; b++) for (let a = b + 2; a <= 18; a++) {
    if (a - b >= 2) out.push({ a, op: '−', b, answer: a - b, key: a + '-' + b })
  }
  return out
}

export function multiplyFacts(tables = [2, 5, 10]): Fact[] {
  const out: Fact[] = []
  tables.forEach((t) => {
    for (let n = 1; n <= 12; n++) out.push({ a: t, op: '×', b: n, answer: t * n, key: t + 'x' + n })
  })
  return out
}

export function pickFact(pool: Fact[], prev?: string): Fact {
  const list = pool.filter((f) => f.key !== prev)
  return list[Math.floor(Math.random() * list.length)] || pool[0]
}
