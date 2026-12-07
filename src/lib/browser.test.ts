import { describe, expect, it } from 'vitest'
import { isInAppBrowser, isPhone, realBrowserLink } from './browser.ts'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)'
const SAFARI = `${IPHONE} Version/18.5 Mobile/15E148 Safari/604.1`
const IPHONE_MESSENGER = `${IPHONE} Mobile/15E148 [FBAN/MessengerForiOS;FBAV/500.0]`
const CHROME = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
const ANDROID_WEBVIEW =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36'
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

describe('browser detection', () => {
  it('asks phones but not computers to install', () => {
    expect([SAFARI, CHROME, DESKTOP].map(isPhone)).toEqual([true, true, false])
  })

  it('tells in-app browsers from real ones', () => {
    expect([IPHONE_MESSENGER, ANDROID_WEBVIEW].map(isInAppBrowser)).toEqual([true, true])
    expect([SAFARI, CHROME, DESKTOP].map(isInAppBrowser)).toEqual([false, false, false])
  })

  it('links out to the real browser', () => {
    expect(realBrowserLink('https://example.com/', IPHONE_MESSENGER)).toBe('x-safari-https://example.com/')
    expect(realBrowserLink('https://example.com/', ANDROID_WEBVIEW)).toBe(
      'intent://example.com/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fexample.com%2F;end',
    )
  })
})
