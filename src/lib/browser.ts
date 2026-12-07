export function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
}

export function isIos(ua: string): boolean {
  return /iPhone|iPad|iPod/.test(ua)
}

/** On a computer the app is just a web page, so only phones are asked to install it. */
export function isPhone(ua: string): boolean {
  return isIos(ua) || /Android/.test(ua)
}

/**
 * Messenger, Instagram and similar open links in a browser of their own, which can't install the app
 * and where Google refuses to sign people in. Ask only when not installed: the installed app on iPhone
 * lacks "Safari/" too.
 */
export function isInAppBrowser(ua: string): boolean {
  if (/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Snapchat|WhatsApp|Line\//.test(ua)) return true
  // Android WebViews mark themselves with "; wv)"; iPhone in-app browsers lack Safari's "Safari/" token.
  if (/Android/.test(ua)) return /; wv\)/.test(ua)
  return isIos(ua) && !/Safari\//.test(ua)
}

/** A link that leaves the in-app browser and opens `link` in the phone's real one. */
export function realBrowserLink(link: string, ua: string): string {
  // Opens Safari on iOS 17 and later.
  if (isIos(ua)) return link.replace(/^https:\/\//, 'x-safari-https://')
  const url = new URL(link)
  // Android intent: opens Chrome, or the normal link in the default browser if Chrome is missing.
  return `intent://${url.host}${url.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(link)};end`
}
