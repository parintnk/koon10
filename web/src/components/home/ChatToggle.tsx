'use client'
import { useEffect } from 'react'

// Ported: play the AEO chat once in view; the toggle swaps the answer and replays a short version.
export function ChatToggle() {
  useEffect(() => {
    const chat = document.querySelector<HTMLElement>('.chat')!
    const btns = [...document.querySelectorAll<HTMLButtonElement>('.seg button')]
    const replay = (fast: boolean) => { chat.classList.remove('play', 'fast'); void chat.offsetWidth; chat.classList.add('play'); if (fast) chat.classList.add('fast') }
    const clicks = btns.map((b) => { const f = () => { btns.forEach((x) => x.classList.toggle('on', x === b)); chat.dataset.mode = b.dataset.m; replay(true) }; b.addEventListener('click', f); return f })
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { replay(false); io.disconnect() } }, { threshold: 0.35 })
    io.observe(chat)
    return () => { io.disconnect(); btns.forEach((b, i) => b.removeEventListener('click', clicks[i])) }
  }, [])
  return null
}
