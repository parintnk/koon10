'use client'
import { useEffect } from 'react'

// Ported from site/index.html: looping carousel; positions -2..2 are styled in CSS. Initial state is server-rendered.
export function HeroSlider() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.show')!
    const slides = [...root.querySelectorAll<HTMLElement>('.slide')], n = slides.length
    const cap = root.querySelector('.cap')!, dots = [...root.querySelectorAll<HTMLButtonElement>('.dots button')]
    const hero = root.closest<HTMLElement>('.hero')!
    let cur = 0, timer: ReturnType<typeof setInterval> | undefined
    const go = (i: number) => {
      cur = (i + n) % n
      slides.forEach((s, j) => { let p = (j - cur + n) % n; if (p > n / 2) p -= n; s.dataset.pos = String(p); s.setAttribute('aria-hidden', String(p !== 0)) })
      hero.style.setProperty('--glow', slides[cur].dataset.glow!)
      cap.firstElementChild!.textContent = slides[cur].dataset.name!; cap.lastElementChild!.textContent = slides[cur].dataset.cat!
      dots.forEach((d, j) => d.setAttribute('aria-current', String(j === cur)))
    }
    const stop = () => clearInterval(timer)
    const play = () => { stop(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(cur + 1), 3500) }
    dots.forEach((d, i) => (d.onclick = () => { go(i); play() }))
    root.querySelector<HTMLButtonElement>('.prev')!.onclick = () => { go(cur - 1); play() }
    root.querySelector<HTMLButtonElement>('.next')!.onclick = () => { go(cur + 1); play() }
    slides.forEach((s, j) => (s.onclick = () => { if (s.dataset.pos !== '0') { go(j); play() } }))
    root.onmouseenter = stop; root.onmouseleave = play
    let x0: number | null = null
    const down = (e: PointerEvent) => (x0 = e.clientX)
    const up = (e: PointerEvent) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { go(cur + (e.clientX < x0 ? 1 : -1)); play() } x0 = null }
    root.addEventListener('pointerdown', down); root.addEventListener('pointerup', up)
    play()
    return () => { stop(); root.removeEventListener('pointerdown', down); root.removeEventListener('pointerup', up) }
  }, [])
  return null
}
