'use client'
import { useEffect } from 'react'

// Phones only: pin one stage and scrub each following card over the previous one (GSAP).
// GSAP is fetched by dynamic import when #services nears the viewport at ≤900px, never on desktop,
// and fully reverted if the viewport grows past 900px.
export function MobileServiceCards() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.querySelector<HTMLElement>('[data-tabs]')!
    const section = document.getElementById('services')!
    const phone = matchMedia('(max-width: 900px)')
    let ctx: { revert(): void } | null = null
    let near = false, alive = true
    let unload: (() => void)[] = []

    const start = async () => {
      if (ctx || !near || !phone.matches) return
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (!alive || ctx || !phone.matches) return
      gsap.registerPlugin(ScrollTrigger)
      const items = [...root.querySelectorAll<HTMLElement>('.svc-item')]
      ctx = gsap.context(() => {
        root.classList.add('svc-gsap')
        gsap.set(items.slice(1), { yPercent: 110 })
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.closest('.svc-stick'), start: 'top 84px',
            end: () => `+=${Math.round(innerHeight * 1.15 * (items.length - 1))}`,
            pin: true, pinSpacing: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          },
        })
        items.slice(1).forEach((item, i) => tl.to(item, { yPercent: 0, ease: 'none', duration: 1 }, i))
      })
      const refresh = () => ScrollTrigger.refresh()
      root.querySelectorAll('img').forEach((img) => {
        if (img.complete) return
        img.addEventListener('load', refresh, { once: true })
        unload.push(() => img.removeEventListener('load', refresh))
      })
    }
    const stop = () => { unload.forEach((f) => f()); unload = []; ctx?.revert(); ctx = null; root.classList.remove('svc-gsap') }
    const onMedia = () => (phone.matches ? start() : stop())

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; io.disconnect(); start() } }, { rootMargin: '600px' })
    io.observe(section)
    phone.addEventListener('change', onMedia)
    return () => { alive = false; io.disconnect(); phone.removeEventListener('change', onMedia); stop() }
  }, [])
  return null
}
