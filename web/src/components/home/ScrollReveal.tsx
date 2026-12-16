'use client'
import { useEffect } from 'react'

// Ported: steps rail fill, scroll reveal (0.1s stagger) and count-up. Reveal is skipped under reduced motion,
// so content is never hidden behind an animation start state for those users (or without JS: .motion is never set).
export function ScrollReveal() {
  useEffect(() => {
    const st = document.querySelector('.steps')
    const stepsIo = new IntersectionObserver(([e], o) => { if (e.isIntersecting) { st!.classList.add('filled'); o.disconnect() } }, { threshold: 0.3 })
    if (st) stepsIo.observe(st)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => stepsIo.disconnect()

    document.documentElement.classList.add('motion')
    const groups = ['.sec-head', '#services .svcs', '.steps', '.rwall', '.plans', '.band', '.faq', '.final', '.stats']
    const items: HTMLElement[] = []
    groups.forEach((sel) => document.querySelectorAll<HTMLElement>(sel).forEach((g) => {
      const kids = ['.steps', '.plans', '.sec-head'].includes(sel) ? ([...g.children] as HTMLElement[]) : [g]
      kids.forEach((k, i) => { k.classList.add('rv'); k.style.setProperty('--d', i * 0.1 + 's'); items.push(k) })
    }))
    const rafs = new Set<number>()
    const raf = (f: FrameRequestCallback) => { const id = requestAnimationFrame((t) => { rafs.delete(id); f(t) }); rafs.add(id) }
    const countUp = (el: Element) => {
      const m = el.textContent!.match(/^([^\d]*)([\d.]+)(.*)$/); if (!m) return
      const [, pre, num, post] = m, end = parseFloat(num), dec = (num.split('.')[1] || '').length, t0 = performance.now()
      const tick = (t: number) => { const k = Math.min((t - t0) / 1200, 1), v = end * (1 - Math.pow(1 - k, 3))
        el.textContent = pre + v.toFixed(dec) + post; if (k < 1) raf(tick) }
      raf(tick)
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('in'); io.unobserve(e.target)
      e.target.querySelectorAll('.num, .stats b').forEach(countUp)
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' })
    items.forEach((el) => io.observe(el))
    return () => { stepsIo.disconnect(); io.disconnect(); rafs.forEach(cancelAnimationFrame); document.documentElement.classList.remove('motion') }
  }, [])
  return null
}
