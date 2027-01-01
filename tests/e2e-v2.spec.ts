import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const ART = '/opt/cursor/artifacts'
mkdirSync(ART, { recursive: true })

async function login(page: Page, role: string, pin: string) {
  await page.goto('/')
  await page.evaluate(() => sessionStorage.removeItem('ju_role'))
  await page.goto('/')
  await page.locator(`[data-profile="${role}"]`).click()
  for (const d of pin) await page.locator(`[data-pin="${d}"]`).click()
}

async function noOverlap(page: Page, selector: string) {
  const boxes = await page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height, t: (el as HTMLElement).innerText?.slice(0, 40) }
    }).filter((b) => b.w > 2 && b.h > 2),
  )
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]
      const hit = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
      if (hit) {
        const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
        const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
        if (overlapX > 8 && overlapY > 8) {
          throw new Error(`overlap ${selector}: ${a.t} vs ${b.t}`)
        }
      }
    }
  }
}

async function aboveFold(page: Page, selector: string) {
  const height = page.viewportSize()?.height || 900
  const clipped = await page.locator(selector).evaluateAll((els, viewH) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { t: (el as HTMLElement).innerText?.slice(0, 40), top: r.top, bottom: r.bottom }
    }).filter((b) => b.top < -1 || b.bottom > viewH + 1),
  height)
  if (clipped.length) throw new Error(`clipped ${selector}: ${JSON.stringify(clipped)}`)
}

async function mapClear(page: Page) {
  const bits = '[data-top-bar], [data-map-hero], [data-stop], [data-chest], [data-bottom-dock]'
  await noOverlap(page, bits)
  await aboveFold(page, '[data-stop], [data-chest], [data-bottom-dock], [data-map-hero], [data-top-bar]')
  await expect(page.locator('[data-road="scurve"]')).toBeVisible()
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: resolve(ART, name), fullPage: false })
}

async function shotEl(page: Page, selector: string, name: string) {
  await page.locator(selector).screenshot({ path: resolve(ART, name) })
}

test.describe('v2 family learning', () => {
  test('login, worlds, shop, album at 1440 and 1280', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('[data-screen="login"]')).toBeVisible()
    await shot(page, 'login-v2-1440.png')
    await noOverlap(page, '[data-profile-grid] button')

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await noOverlap(page, '[data-profile-grid] button')

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.evaluate(() => sessionStorage.setItem('ju_role', 'julianna'))
    await page.goto('/#/worlds')
    await expect(page.locator('[data-world-preview="whisperwood"]')).toBeVisible()
    await shotEl(page, '[data-world-preview="whisperwood"]', 'world-whisperwood-preview-1440.png')
    await shotEl(page, '[data-world-preview="volcano"]', 'world-volcano-preview-1440.png')
    await shotEl(page, '[data-world-preview="coral"]', 'world-coral-preview-1440.png')
    await shotEl(page, '[data-world-preview="starlight"]', 'world-starlight-preview-1440.png')
    await shotEl(page, '[data-world-preview="arcade"]', 'world-arcade-preview-1440.png')
    await noOverlap(page, '[data-world-preview]')

    await page.evaluate(() => {
      localStorage.setItem('ju_ui_v2_stars', JSON.stringify({ stars: 500 }))
    })
    await page.evaluate(() => sessionStorage.setItem('ju_role', 'julianna'))
    await page.goto('/#/shop')
    await expect(page.locator('[data-screen="shop"]')).toBeVisible()
    await page.locator('[data-shop-item="hat-crown"]').click()
    await page.goto('/#/album')
    await expect(page.locator('[data-screen="album"]')).toBeVisible()
    await expect(page.locator('[data-card="fern-fox"]')).toBeVisible()
    await shot(page, 'card-album-v2-1440.png')

    await page.evaluate(() => {
      localStorage.setItem('ju_ui_v2_worlds', JSON.stringify({
        unlockedWorlds: ['whisperwood', 'volcano', 'coral', 'starlight', 'arcade'],
        activeWorld: 'volcano',
        streak: { julianna: 0, dorian: 0, family: 0, last: {} },
      }))
    })
    await login(page, 'dorian', '1357')
    await expect(page.locator('[data-screen="dorian"]')).toBeVisible()
    await shot(page, 'volcano-valley-scurve-v3-1440.png')
    await mapClear(page)
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('ju_ui_v2_worlds') || '{}')
      raw.activeWorld = 'coral'
      localStorage.setItem('ju_ui_v2_worlds', JSON.stringify(raw))
    })
    await page.reload()
    await expect(page.locator('[data-screen="dorian"]')).toBeVisible()
    await shot(page, 'coral-kingdom-scurve-v3-1440.png')
    await mapClear(page)
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('ju_ui_v2_worlds') || '{}')
      raw.activeWorld = 'starlight'
      localStorage.setItem('ju_ui_v2_worlds', JSON.stringify(raw))
    })
    await page.reload()
    await expect(page.locator('[data-screen="dorian"]')).toBeVisible()
    await shot(page, 'starlight-citadel-scurve-v3-1440.png')
    await mapClear(page)
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('ju_ui_v2_worlds') || '{}')
      raw.activeWorld = 'arcade'
      localStorage.setItem('ju_ui_v2_worlds', JSON.stringify(raw))
    })
    await page.reload()
    await expect(page.locator('[data-screen="dorian"]')).toBeVisible()
    await shot(page, 'turbo-pixel-arcade-scurve-v3-1440.png')
    await mapClear(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await mapClear(page)
  })

  test('dorian map and a kindergarten game', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page, 'dorian', '1357')
    await expect(page.locator('[data-screen="dorian"]')).toBeVisible()
    await expect(page.locator('[data-quest-trail]')).toBeVisible()
    await shot(page, 'whisperwood-scurve-v3-1440.png')
    await mapClear(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await mapClear(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.locator('[data-stop="warmup"]').click()
    await expect(page.locator('[data-calm-question]')).toBeVisible({ timeout: 15000 })
    await shot(page, 'calm-question-1440.png')
    await page.locator('[data-choice]').first().click()
    await page.goto('/#/kinder/frames')
    await expect(page.locator('[data-activity="frames"]')).toBeVisible()
    await page.goto('/#/kinder/groups')
    await expect(page.locator('[data-activity="groups"]')).toBeVisible()
    await page.goto('/#/kinder/tens')
    await expect(page.locator('[data-activity="tens"]')).toBeVisible()
  })

  test('julianna quest, skills source, multiplication', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page, 'julianna', '0518')
    await expect(page.locator('[data-screen="julianna"]')).toBeVisible()
    await shot(page, 'julianna-quest-scurve-v3-1440.png')
    await mapClear(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await mapClear(page)
    await page.goto('/#/play/multiply')
    await expect(page.locator('[data-math-mode="multiply"]')).toBeVisible()
    const fact = await page.locator('[data-fact]').getAttribute('data-fact')
    expect(fact).toMatch(/^(2|5|10)x/)
    await page.goto('/#/play/unscramble')
    await expect(page.locator('[data-game="unscramble"]')).toBeVisible()
    await page.goto('/#/play/reading')
    await expect(page.locator('[data-game="reading"]')).toBeVisible()
  })

  test('family money lessons 1-16 and stock market', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.evaluate(() => {
      const complete: Record<string, string> = {}
      for (let i = 1; i <= 15; i++) complete[String(i)] = new Date().toISOString()
      localStorage.setItem('ju_family_lessons_v1', JSON.stringify({ complete, override: {} }))
    })
    await login(page, 'family', '2468')
    await expect(page.locator('[data-lesson="1"]')).toBeVisible()
    await expect(page.locator('[data-lesson="16"]')).toBeVisible()
    await page.goto('/#/lesson/1')
    await expect(page.locator('[data-lesson="1"]')).toBeVisible()
    await page.locator('[data-next]').click()
    await page.goto('/#/lesson/16')
    await expect(page.locator('[data-lesson="16"]')).toBeVisible()
    for (let i = 0; i < 8; i++) {
      if (await page.locator('[data-stock-market]').count()) break
      if (await page.locator('[data-next]').count()) await page.locator('[data-next]').click()
    }
    await expect(page.locator('[data-stock-market]')).toBeVisible()
    await shot(page, 'family-stock-market-v2-1440.png')
    await page.locator('[data-company="aapl"]').getByRole('button', { name: 'Buy' }).click()
    await page.locator('[data-next-day]').click()
  })

  test('parent dashboard action center and julianna skills grid', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.evaluate(() => {
      localStorage.setItem('ju_results_v1', JSON.stringify([
        { id: 'r1', ts: new Date().toISOString(), session: 's', week: '2026-11-16', subject: 'spelling', type: 'unscramble', word: 'popcorn', typed: 'pop', typedAll: ['pop'], correct: false, tries: 1 },
      ]))
    })
    await login(page, 'parent', '1821')
    await expect(page.locator('[data-action-center]')).toBeVisible()
    await expect(page.locator('[data-action-card="spelling"]')).toBeVisible()
    await shot(page, 'parent-dashboard-polish-1440.png')
    await expect(page.locator('[data-tile-grid]')).not.toContainText('Open')
    await page.locator('[data-tile="skills"]').click()
    await expect(page.locator('[data-skills-grid]')).toBeVisible()
    await expect(page.locator('[data-skills-grid]')).toContainText('Spelling')
    await expect(page.locator('[data-skills-grid]')).not.toContainText('Sight words')
    await shot(page, 'parent-skills-grid-1440.png')
    await page.setViewportSize({ width: 1280, height: 800 })
    await noOverlap(page, '[data-tile-grid] button')
  })

  test('v9 backup import and v10 export', async ({ page }) => {
    await page.goto('/')
    const v9 = {
      app: 'ju-learning',
      version: 9,
      exportedAt: new Date().toISOString(),
      results: [{ id: 'imp1', ts: '2026-11-16T12:00:00.000Z', session: 'sx', week: '2026-11-16', subject: 'spelling', type: 'listen', word: 'football', typed: 'football', typedAll: ['football'], correct: true, tries: 1 }],
      stickers: { '2026-11-16': { 'spelling:listen': true } },
      hints: [],
      flags: [],
      money: { done: {}, answers: [] },
      math: { rounds: [{ id: 'm1', ts: '2026-11-16T12:00:00.000Z', score: 12, misses: {} }] },
      reading: { rounds: [], flashWpm: 60, smoothStreak: 0, smoothAt: 60 },
      profiles: {
        dorian: {
          results: [], stickers: {}, hints: [], flags: [],
          money: { done: {}, answers: [] },
          kinder: { answers: [{ id: 'k1', ts: '2026-11-16T12:00:00.000Z', session: 'ks', activity: 'count', item: '4', correct: true }], rounds: [], levels: { count: 2 }, stars: [] },
          plan: { days: {}, ledger: [{ id: 'L1', ts: '2026-11-16T12:00:00.000Z', date: '2026-11-16', kind: 'earn', amount: 2, stop: 'warmup' }] },
        },
        family: { results: [], stickers: {}, hints: [], flags: [], lessons: { complete: { '1': '2026-11-01T00:00:00.000Z' }, override: {} } },
      },
    }
    await login(page, 'parent', '1821')
    await page.locator('[data-tile="settings"]').click()
    const result = await page.evaluate(async (backup) => {
      const api = (window as unknown as { __juBackup: { importAll: (d: unknown) => Promise<unknown>; exportAll: (o?: { recordings?: boolean }) => Promise<Record<string, unknown>> } }).__juBackup
      await api.importAll(backup)
      const out = await api.exportAll({ recordings: false }) as {
        version: number
        results?: { word: string }[]
        math?: { rounds: { score: number }[] }
        ui_v2?: unknown
        profiles?: { dorian?: { kinder?: { answers?: { item: string }[] }; plan?: { ledger?: { amount: number }[] } }; family?: { lessons?: { complete?: Record<string, string> } } }
      }
      return {
        version: out.version,
        word: out.results?.[0]?.word,
        kinder: out.profiles?.dorian?.kinder?.answers?.[0]?.item,
        plan: out.profiles?.dorian?.plan?.ledger?.[0]?.amount,
        lesson: out.profiles?.family?.lessons?.complete?.['1'],
        ui: !!out.ui_v2,
        math: out.math?.rounds?.[0]?.score,
      }
    }, v9)
    expect(result.version).toBe(10)
    expect(result.word).toBe('football')
    expect(result.kinder).toBe('4')
    expect(result.plan).toBe(2)
    expect(result.lesson).toBeTruthy()
    expect(result.ui).toBeTruthy()
    expect(result.math).toBe(12)
  })

  test('elevenlabs manifest and sample clips load', async ({ page }) => {
    const manifest = await page.request.get('/audio/el-manifest.json')
    expect(manifest.status()).toBe(200)
    const body = await manifest.json() as Record<string, string>
    expect(Object.keys(body).length).toBeGreaterThanOrEqual(139)
    expect(body['word-popcorn']).toBe('audio/el/spell-popcorn.mp3')
    expect(body['hear']).toBe('audio/el/word-hear.mp3')
    expect(body['prompt-dorian-hello']).toBe('audio/el/prompt-dorian-hello.mp3')
    expect(body['prompt-yes']).toBe('audio/el/prompt-yes.mp3')
    expect(body['yes-']).toBe('audio/el/prompt-yes.mp3')
    expect(body['sent-see-full']).toBe('audio/el/sent-see-full.mp3')
    expect(body['misc-blank']).toBe('audio/el/misc-blank.mp3')
    expect(body['num-7']).toBe('audio/el/num-7.mp3')
    expect(body['num-none']).toBe('audio/el/num-none.mp3')
    for (const path of ['/audio/el/prompt-dorian-hello.mp3', '/audio/el/prompt-julianna-hello.mp3', '/audio/el/sight-she.mp3', '/audio/el/word-cat.mp3', '/audio/el/num-7.mp3', '/audio/el/misc-blank.mp3', '/audio/el/sent-see-full.mp3']) {
      const clip = await page.request.get(path)
      expect(clip.status(), path).toBe(200)
      expect((await clip.body()).byteLength).toBeGreaterThan(500)
    }
  })

  test('celebration card reveal hook', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.evaluate(() => {
      localStorage.setItem('ju_ui_v2_cards', JSON.stringify(['fern-fox']))
    })
    await page.evaluate(() => sessionStorage.setItem('ju_role', 'julianna'))
    await page.goto('/#/album')
    await expect(page.locator('[data-card="fern-fox"]')).toContainText('Fern the Fox')
    await shot(page, 'card-album-owned-v2-1440.png')
    await page.locator('[data-card="fern-fox"]').click()
    await expect(page.locator('[data-celebration]')).toBeVisible()
    await expect(page.locator('[data-card-reveal="fern-fox"]')).toBeVisible()
    await page.waitForTimeout(700)
    await shot(page, 'card-reveal-v3-1440.png')
  })
})
