'use client'
import { useEffect } from 'react'

// Ported: play the AEO chat once in view; the toggle swaps the answer and replays a short version.
export function ChatToggle() {
  useEffect(() => {
    const chat = document.querySelector<HTMLElement>('.chat')!
    const btns = [...document.querySelectorAll<HTMLButtonElement>('.seg button')]
    const replay = (fast: boolean) => { chat.classList.remove('play', 'fast'); void chat.offsetWidth; chat.classList.add('play'); if (fast) chat.classList.add('fast') }
    btns.forEach((b) => (b.onclick = () => { btns.forEach((x) => x.classList.toggle('on', x === b)); chat.dataset.mode = b.dataset.m; replay(true) }))
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { replay(false); io.disconnect() } }, { threshold: 0.35 })
    io.observe(chat)
    return () => io.disconnect()
  }, [])
  return null
}
