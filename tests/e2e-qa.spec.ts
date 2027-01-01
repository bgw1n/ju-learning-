import { test, expect, type Page } from '@playwright/test'

const PINS: Record<string, string> = {
  julianna: '0518',
  dorian: '1357',
  family: '2468',
  parent: '1821',
}

const HOMES: Record<string, string> = {
  julianna: '[data-screen="julianna"]',
  dorian: '[data-screen="dorian"]',
  family: '[data-screen="family"]',
  parent: '[data-screen="parent"]',
}

async function login(page: Page, role: string) {
  await page.goto('/')
  await page.evaluate(() => sessionStorage.removeItem('ju_role'))
  await page.goto('/')
  await page.locator(`[data-profile="${role}"]`).click()
  for (const d of PINS[role]) await page.locator(`[data-pin="${d}"]`).click()
  await expect(page.locator(HOMES[role])).toBeVisible()
}

function watchPage(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
  page.on('response', (r) => {
    if (r.status() === 404 && !r.url().includes('favicon')) errors.push('404: ' + r.url())
  })
  return errors
}

async function expectStillLoggedIn(page: Page, role: string) {
  await expect(page.locator('[data-screen="login"]')).toHaveCount(0)
  await expect(page.locator(HOMES[role])).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('ju_role'))).toBe(role)
}

async function trackClipPlayback(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __juClips: string[] }
    w.__juClips = []
    const Orig = window.Audio
    const Wrapped = function (this: HTMLAudioElement, src?: string) {
      const audio = src !== undefined ? new Orig(src) : new Orig()
      if (src) w.__juClips.push(String(src))
      return audio
    }
    Wrapped.prototype = Orig.prototype
    window.Audio = Wrapped as unknown as typeof Audio
  })
}

async function playedClips(page: Page) {
  return page.evaluate(() => (window as unknown as { __juClips?: string[] }).__juClips || [])
}

test.describe('qa regressions', () => {
  test('worlds, shop, cards, trophies home never logs out any profile', async ({ page }) => {
    const errors = watchPage(page)
    for (const role of ['julianna', 'dorian', 'family', 'parent']) {
      await login(page, role)
      for (const path of ['Worlds', 'Shop', 'Cards', 'Trophies']) {
        if (role === 'parent') {
          await page.goto('/#/' + (path === 'Cards' ? 'album' : path === 'Trophies' ? 'milestones' : path.toLowerCase()))
        } else {
          await page.getByRole('link', { name: path }).click()
        }
        await expect(page.locator('[data-home]')).toBeVisible()
        await page.locator('[data-home]').click()
        await expectStillLoggedIn(page, role)
      }
      await page.locator('[data-logout]').click()
      await expect(page.locator('[data-screen="login"]')).toBeVisible()
      expect(await page.evaluate(() => sessionStorage.getItem('ju_role'))).toBeNull()
    }
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('reload keeps the session and wrong PIN stays on login', async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-profile="julianna"]').click()
    for (const d of '0000') await page.locator(`[data-pin="${d}"]`).click()
    await expect(page.getByText('Try that PIN again.')).toBeVisible()
    await login(page, 'dorian')
    await page.reload()
    await expectStillLoggedIn(page, 'dorian')
  })

  test('unscramble starts empty and resets between words', async ({ page }) => {
    await login(page, 'julianna')
    await page.goto('/#/play/unscramble')
    await expect(page.locator('[data-game="unscramble"]')).toBeVisible()
    const first = await page.locator('[data-answer] span').allTextContents()
    expect(first.every((ch) => ch === '')).toBeTruthy()
    expect(first.length).toBeGreaterThan(2)
    for (let t = 0; t < 3; t++) {
      const tiles = page.locator('[data-letter]')
      const n = await tiles.count()
      for (let i = 0; i < n; i++) await tiles.nth(i).click()
      await page.getByRole('button', { name: 'Check my word' }).click()
      if ((await page.locator('[data-game="unscramble"]').innerText()).includes('2 /')) break
    }
    await expect(page.locator('[data-game="unscramble"]')).toContainText('2 /')
    const second = await page.locator('[data-answer] span').allTextContents()
    expect(second.every((ch) => ch === '')).toBeTruthy()
    await expect(page.locator('[data-letter][disabled]')).toHaveCount(0)
  })

  test('julianna spelling hear plays an elevenlabs clip', async ({ page }) => {
    const errors = watchPage(page)
    await login(page, 'julianna')
    const spoken: string[] = []
    await page.exposeFunction('__noteSpeak', (t: string) => { spoken.push(t) })
    await page.evaluate(() => {
      const orig = window.speechSynthesis.speak.bind(window.speechSynthesis)
      window.speechSynthesis.speak = (u) => { (window as unknown as { __noteSpeak: (t: string) => void }).__noteSpeak(u.text); return orig(u) }
    })
    const clipReq = page.waitForResponse((r) => r.url().includes('/audio/el/') && r.url().endsWith('.mp3') && r.ok(), { timeout: 15000 })
    await page.goto('/#/play/listen')
    await expect(page.locator('[data-game="listen"]')).toBeVisible()
    const clip = await clipReq
    expect([200, 206]).toContain(clip.status())
    expect(clip.url()).toMatch(/\/audio\/el\/.+\.mp3/)
    expect((await page.request.get(new URL(clip.url()).pathname)).status()).toBe(200)
    const hearClip = page.waitForResponse((r) => r.url().includes('/audio/el/') && r.url().endsWith('.mp3') && r.ok(), { timeout: 15000 })
    await page.locator('[data-hear]').click()
    const heard = await hearClip
    expect([200, 206]).toContain(heard.status())
    expect(heard.url()).toMatch(/\/audio\/el\/.+\.mp3/)
    expect((await page.request.get(new URL(heard.url()).pathname)).status()).toBe(200)
    await expect.poll(async () => page.evaluate(() => (window as unknown as { __juSpeech?: () => { lastSource: string; lastFallback: string } }).__juSpeech?.().lastSource)).toBe('clip')
    const speech = await page.evaluate(() => (window as unknown as { __juSpeech?: () => { lastSource: string; lastFallback: string; lastClip: string } }).__juSpeech?.())
    expect(speech?.lastSource).toBe('clip')
    expect(speech?.lastFallback).toBe('')
    expect(spoken, spoken.join('\n')).toEqual([])
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('family lessons and dorian prompts play elevenlabs clips', async ({ page }) => {
    const errors = watchPage(page)
    await trackClipPlayback(page)
    await login(page, 'family')
    const lessonClip = page.waitForResponse((r) => r.url().includes('/audio/el/money-') && r.url().endsWith('.mp3') && r.ok(), { timeout: 15000 })
    await page.goto('/#/lesson/1')
    await expect(page.locator('[data-lesson="1"]')).toBeVisible()
    const lessonHeard = await lessonClip
    expect([200, 206]).toContain(lessonHeard.status())
    expect((await page.request.get(new URL(lessonHeard.url()).pathname)).status()).toBe(200)
    await expect.poll(async () => page.evaluate(() => (window as unknown as { __juSpeech?: () => { lastSource: string; lastFallback: string } }).__juSpeech?.().lastSource)).toBe('clip')
    const beforeLessonReplay = (await playedClips(page)).filter((url) => url.includes('/audio/el/money-')).length
    await page.getByRole('button', { name: 'Hear it again' }).click()
    await expect.poll(async () => (await playedClips(page)).filter((url) => url.includes('/audio/el/money-')).length).toBeGreaterThan(beforeLessonReplay)
    const lessonReplay = (await playedClips(page)).filter((url) => url.includes('/audio/el/money-')).at(-1) || ''
    expect((await page.request.get(new URL(lessonReplay, 'http://127.0.0.1:4173').pathname)).status()).toBe(200)

    await login(page, 'dorian')
    const promptClip = page.waitForResponse((r) => r.url().includes('/audio/el/prompt-which-has-more.mp3') && r.ok(), { timeout: 15000 })
    await page.goto('/#/kinder/more')
    await expect(page.locator('[data-activity="more"]')).toBeVisible()
    const promptHeard = await promptClip
    expect([200, 206]).toContain(promptHeard.status())
    expect((await page.request.get(new URL(promptHeard.url()).pathname)).status()).toBe(200)
    const beforePromptReplay = (await playedClips(page)).filter((url) => url.includes('/audio/el/prompt-which-has-more.mp3')).length
    await page.getByRole('button', { name: 'Hear it again' }).click()
    await expect.poll(async () => (await playedClips(page)).filter((url) => url.includes('/audio/el/prompt-which-has-more.mp3')).length).toBeGreaterThan(beforePromptReplay)
    expect((await page.request.get('/audio/el/prompt-which-has-more.mp3')).status()).toBe(200)
    await expect.poll(async () => page.evaluate(() => (window as unknown as { __juSpeech?: () => { lastSource: string; lastFallback: string } }).__juSpeech?.().lastSource)).toBe('clip')
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('hear and existing elevenlabs clips play instead of browser fallback', async ({ page }) => {
    await login(page, 'dorian')
    const clipReq = page.waitForResponse((r) => r.url().includes('/audio/el/') && r.url().endsWith('.mp3') && r.ok(), { timeout: 15000 })
    await page.goto('/#/kinder/build')
    await expect(page.locator('[data-activity="build"]')).toBeVisible()
    await clipReq
    await expect(page.locator('[data-activity="build"]')).toContainText('Let’s build the word.')
    await page.goto('/#/kinder/sight')
    await expect(page.locator('[data-activity="sight"]')).toBeVisible()
    const sightClip = page.waitForResponse((r) => /\/audio\/el\/(sight-|prompt-)/.test(r.url()) && r.ok(), { timeout: 15000 })
    await page.getByRole('button', { name: 'Hear it again' }).click()
    await sightClip
  })

  test('mute silences voice playback', async ({ page }) => {
    await login(page, 'julianna')
    await page.locator('[data-mute]').click()
    await expect(page.locator('[data-mute]')).toHaveText('Unmute')
    const spoken: string[] = []
    await page.exposeFunction('__noteSpeak', (t: string) => { spoken.push(t) })
    await page.evaluate(() => {
      const orig = window.speechSynthesis.speak.bind(window.speechSynthesis)
      window.speechSynthesis.speak = (u) => { (window as unknown as { __noteSpeak: (t: string) => void }).__noteSpeak(u.text); return orig(u) }
    })
    await page.goto('/#/play/listen')
    await expect(page.locator('[data-game="listen"]')).toBeVisible()
    await page.waitForTimeout(600)
    expect(spoken).toEqual([])
  })

  test('listen typebox starts empty on the next word', async ({ page }) => {
    await login(page, 'julianna')
    await page.goto('/#/play/listen')
    await expect(page.locator('[data-typebox]')).toHaveValue('')
    await page.locator('[data-typebox]').fill('zzzz')
    await page.getByRole('button', { name: 'Check' }).click()
    await page.locator('[data-typebox]').fill('zzzz')
    await page.getByRole('button', { name: 'Check' }).click()
    await page.locator('[data-typebox]').fill('zzzz')
    await page.getByRole('button', { name: 'Check' }).click()
    await expect(page.locator('[data-game="listen"]')).toContainText('2 /')
    await expect(page.locator('[data-typebox]')).toHaveValue('')
  })

  test('julianna games, math keyboard, and grown-up tiles', async ({ page }) => {
    const errors = watchPage(page)
    await login(page, 'julianna')
    for (const game of ['unscramble', 'hangman', 'match', 'listen', 'clap', 'review', 'test', 'flash', 'multiply', 'reading']) {
      await page.goto('/#/play/' + game)
      await expect(page.locator('[data-calm-question], [data-math-mode]')).toBeVisible()
      await page.locator('[data-home]').click()
      await expectStillLoggedIn(page, 'julianna')
    }
    await page.goto('/#/play/multiply')
    await expect(page.locator('[data-math-mode="multiply"]')).toBeVisible()
    await page.keyboard.type('1')
    await expect(page.locator('[data-typed]')).toContainText('1')
    await page.locator('[data-home]').click()
    await page.locator('[data-logout]').click()

    await login(page, 'parent')
    for (const tab of ['julianna', 'dorian', 'family']) {
      await page.locator(`[data-profile-switch="${tab}"]`).click()
      for (const tile of ['today', 'week', 'skills', 'fixit', 'tokens', 'words', 'money', 'reports', 'settings']) {
        await page.locator(`[data-tile="${tile}"]`).click()
        await expect(page.locator(`[data-open-tile="${tile}"]`)).toBeVisible()
        await page.getByRole('button', { name: 'Back', exact: true }).click()
      }
    }
    await page.locator('[data-profile-switch="dorian"]').click()
    await page.locator('[data-tile="tokens"]').click()
    await page.locator('[data-mark-given]').click()
    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await page.locator('[data-tile="skills"]').click()
    await expect(page.locator('[data-skills-grid]')).toBeVisible()
    await page.locator('[data-skill-cell]').first().click()
    await expect(page.locator('[data-skill-misses]')).toBeVisible()
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('dorian shelf games open and home stays logged in', async ({ page }) => {
    await login(page, 'dorian')
    const games = ['warmup', 'letters', 'build', 'sight', 'rhyme', 'rsort', 'who', 'look', 'count', 'add', 'more', 'take', 'shapes', 'sort', 'graph', 'cal', 'hundred', 'frames', 'groups', 'tens', 'push']
    for (const g of games) {
      await page.goto('/#/kinder/' + g)
      await expect(page.locator(`[data-activity="${g}"]`)).toBeVisible({ timeout: 15000 })
      await page.locator('[data-home]').click()
      await expectStillLoggedIn(page, 'dorian')
    }
  })

  test('dorian calendar, take-away, rhyme, push, who, and build stay fair', async ({ page }) => {
    await login(page, 'dorian')
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    await page.goto('/#/kinder/cal')
    await expect(page.locator('[data-activity="cal"]')).toBeVisible()
    const prompt = await page.locator('[data-activity="cal"] p').first().innerText()
    const today = new Date().getDay()
    const ans = days[(today + (prompt.includes('tomorrow') ? 1 : 6)) % 7]
    await expect(page.locator(`[data-choice="${ans}"]`)).toBeVisible()
    await expect(page.locator('[data-visual]')).not.toHaveText('📅')

    await page.goto('/#/kinder/take')
    await expect(page.locator('[data-activity="take"]')).toBeVisible()
    await expect(page.locator('[data-visual]')).toContainText('💨')

    await page.goto('/#/kinder/rhyme')
    await expect(page.locator('[data-activity="rhyme"]')).toBeVisible()
    const rhyme = await page.locator('[data-choice]').allTextContents()
    expect(rhyme.some((c) => /[\u{1F300}-\u{1FAFF}]/u.test(c))).toBeTruthy()
    await expect(page.locator('[data-visual]')).not.toHaveText('🐶')

    await page.goto('/#/kinder/push')
    await expect(page.locator('[data-activity="push"]')).toBeVisible()
    const pushVisual = (await page.locator('[data-visual]').innerText()).trim()
    expect(pushVisual).not.toMatch(/^(door|wagon|drawer|swing)$/)

    await page.goto('/#/kinder/who')
    await expect(page.locator('[data-activity="who"]')).toBeVisible()
    const who1 = await page.locator('[data-activity="who"] p').first().innerText()
    await page.locator('[data-choice]').first().click()
    await expect(page.locator('[data-activity="who"] p').first()).not.toHaveText(who1, { timeout: 15000 })

    await page.goto('/#/kinder/build')
    await expect(page.locator('[data-activity="build"]')).toBeVisible()
    await page.locator('[data-letter]').first().click()
    await expect(page.locator('[data-letter][disabled]')).toHaveCount(1)
    const slots = await page.locator('[data-build-slots] span').allTextContents()
    expect(slots.filter((s) => s.trim()).length).toBe(1)
  })

  test('sight choices include the spoken word and stay on confirmed words', async ({ page }) => {
    await login(page, 'dorian')
    await page.goto('/#/kinder/sight')
    await expect(page.locator('[data-activity="sight"]')).toBeVisible()
    const ids = await page.locator('[data-choice]').evaluateAll((els) => els.map((el) => el.getAttribute('data-choice')))
    expect(ids).toContain('i')
    expect(ids?.length).toBe(4)
  })

  test('family lessons and stock market stay numeric', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      const complete: Record<string, string> = {}
      for (let i = 1; i <= 15; i++) complete[String(i)] = new Date().toISOString()
      localStorage.setItem('ju_family_lessons_v1', JSON.stringify({ complete, override: {} }))
    })
    await login(page, 'family')
    await page.goto('/#/lesson/16')
    for (let i = 0; i < 10; i++) {
      if (await page.locator('[data-stock-market]').count()) break
      if (await page.locator('[data-next]').count()) await page.locator('[data-next]').click()
    }
    await expect(page.locator('[data-stock-market]')).toBeVisible()
    await page.locator('[data-company="aapl"]').getByRole('button', { name: 'Buy' }).click()
    await page.locator('[data-next-day]').click()
    const cash = await page.locator('[data-market-cash]').innerText()
    expect(cash).not.toMatch(/NaN/)
    await page.getByRole('button', { name: 'Finish lesson' }).click()
    await page.locator('[data-finish-lesson]').click()
    await expect(page.locator('[data-screen="family"]')).toBeVisible()
  })
})
