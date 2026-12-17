import type { Page } from '@playwright/test'

/** Thai words visible on the page, ignoring scripts and the language switch (which says "ไทย"). */
export const thaiOnPage = (page: Page) => page.evaluate(() => {
  const clone = document.body.cloneNode(true) as HTMLElement
  clone.querySelectorAll('script, [hreflang]').forEach((e) => e.remove())
  return clone.innerText.match(/[ก-ฺเ-๛]+/g) ?? []
})
