'use client'
import { useEffect } from 'react'

// Ported from site/index.html: .scrolled after 8px; on phones (CSS) hide on scroll down past 120px,
// show on scroll up, 6px dead zone; never hide while the mobile menu is open. Highlights the in-view nav link.
export function NavScroll() {
  useEffect(() => {
    const h = document.querySelector('header')!
    const menu = document.getElementById('menu') as HTMLInputElement
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav ul a')]
    let lastY = scrollY
    const onScroll = () => {
      const y = scrollY, d = y - lastY
      h.classList.toggle('scrolled', y > 8)
      if (Math.abs(d) > 6) { h.classList.toggle('hide', d > 0 && y > 120 && !menu.checked); lastY = y }
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id))
    }), { rootMargin: '-45% 0px -50% 0px' })
    links.forEach((a) => { const t = a.hash && document.querySelector(a.hash); if (t) io.observe(t) })
    const close = () => (menu.checked = false)
    const mm = [...document.querySelectorAll('.mobile-menu a')]
    mm.forEach((a) => a.addEventListener('click', close))
    return () => { removeEventListener('scroll', onScroll); io.disconnect(); mm.forEach((a) => a.removeEventListener('click', close)) }
  }, [])
  return null
}
