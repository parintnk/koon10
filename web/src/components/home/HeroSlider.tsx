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
    // focus or hover pauses autoplay (WCAG 2.2.2); a click moves and keeps the pause while focus stays
    const focused = () => root.contains(document.activeElement)
    const resume = () => { if (!focused() && !root.matches(':hover')) play() }
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      const dot = t.closest('.dots button'), slide = t.closest<HTMLElement>('.slide')
      if (dot) go(dots.indexOf(dot as HTMLButtonElement))
      else if (t.closest('.prev')) go(cur - 1)
      else if (t.closest('.next')) go(cur + 1)
      else if (slide && slide.dataset.pos !== '0') go(slides.indexOf(slide))
      else return
      resume()
    }
    let x0: number | null = null
    const down = (e: PointerEvent) => { x0 = e.clientX }
    const up = (e: PointerEvent) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { go(cur + (e.clientX < x0 ? 1 : -1)); resume() } x0 = null }
    const out = (e: FocusEvent) => { if (!root.contains(e.relatedTarget as Node)) resume() }
    const ac = new AbortController(), o = { signal: ac.signal }
    root.addEventListener('click', onClick, o); root.addEventListener('pointerdown', down, o); root.addEventListener('pointerup', up, o)
    root.addEventListener('mouseenter', stop, o); root.addEventListener('mouseleave', resume, o)
    root.addEventListener('focusin', stop, o); root.addEventListener('focusout', out, o)
    resume() // not play(): a keyboard user may already be on a control when the script arrives
    return () => { stop(); ac.abort() }
  }, [])
  return null
}
