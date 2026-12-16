'use client'
import { useEffect } from 'react'

// Ported: click to switch; desktop auto-advances when the CSS progress line ends; desktop scroll through the
// pinned block opens each service in turn (phones use MobileServiceCards instead).
export function ServiceTabs() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-tabs]')!
    const items = [...root.querySelectorAll<HTMLElement>('.svc-item')], imgs = [...root.querySelectorAll('.svc-panel img')]
    const phone = matchMedia('(max-width: 900px)')
    let auto = false
    const mode = () => {
      auto = !matchMedia('(prefers-reduced-motion: reduce)').matches && !phone.matches
      root.classList.toggle('static', !auto)
    }
    mode()
    phone.addEventListener('change', mode)
    let cur = 0
    const set = (i: number) => {
      cur = i
      items.forEach((el, k) => { el.classList.toggle('on', k === i); el.querySelector('.svc-tab')!.setAttribute('aria-expanded', String(k === i)) })
      imgs.forEach((im, k) => im.classList.toggle('on', k === i))
    }
    const clicks = items.map((el, i) => { const f = () => set(i); el.querySelector('.svc-tab')!.addEventListener('click', f); return f })
    const pin = root.closest<HTMLElement>('.svc-pin')!, stick = pin.firstElementChild as HTMLElement
    let lastSeg = -1
    const onScroll = () => {
      if (phone.matches) return
      const r = pin.getBoundingClientRect(), top = parseFloat(getComputedStyle(stick).top), dist = r.height - stick.offsetHeight
      if (r.top > top || r.bottom < stick.offsetHeight + top) { lastSeg = -1; return }
      const seg = Math.min(items.length - 1, Math.floor(((top - r.top) / dist) * items.length))
      if (seg === lastSeg) return
      lastSeg = seg; set(seg)
    }
    addEventListener('scroll', onScroll, { passive: true })
    const onEnd = (e: AnimationEvent) => { if (auto && e.animationName === 'svcfill') set((cur + 1) % items.length) }
    root.addEventListener('animationend', onEnd)
    const io = new IntersectionObserver(([e]) => root.classList.toggle('paused', !e.isIntersecting), { threshold: 0.4 })
    io.observe(root)
    return () => {
      removeEventListener('scroll', onScroll); phone.removeEventListener('change', mode); root.removeEventListener('animationend', onEnd); io.disconnect()
      items.forEach((el, i) => el.querySelector('.svc-tab')!.removeEventListener('click', clicks[i]))
    }
  }, [])
  return null
}
