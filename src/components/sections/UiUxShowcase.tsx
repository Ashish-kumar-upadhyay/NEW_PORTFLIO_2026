'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'

const LIVE_URL = 'https://real-state-nu-six.vercel.app/'
const VIDEO_SRC = encodeURI(
  '/assets/uiux/real_estate_story_walkthrough (1).mp4'
)

const notes = [
  {
    label: 'Search',
    text: 'Intent, price, and location sit in one quiet search bar.',
  },
  {
    label: 'Listings',
    text: 'Homes read like an editorial — specs, price, and space at a glance.',
  },
  {
    label: 'Flow',
    text: 'Buy, rent, and sell stay clear from the first screen to the last.',
  },
]

const reveal = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 },
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return '0:00'
  const total = Math.floor(value)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export default function UiUxShowcase() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const progressRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const [needsTap, setNeedsTap] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const video = videoRef.current
    const frame = frameRef.current
    if (!video || !frame) return

    const play = () => {
      const attempt = video.play()
      if (!attempt) return
      attempt
        .then(() => {
          setPlaying(true)
          setNeedsTap(false)
        })
        .catch(() => {
          setPlaying(false)
          setNeedsTap(true)
        })
    }

    if (reduceMotion) {
      video.pause()
      setNeedsTap(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play()
        else {
          video.pause()
          setPlaying(false)
        }
      },
      { threshold: 0.4 }
    )

    observer.observe(frame)

    let frameId = 0
    const paint = () => {
      const duration = video.duration
      if (progressRef.current && Number.isFinite(duration) && duration > 0) {
        progressRef.current.value = String(video.currentTime / duration)
      }
      if (timeRef.current) {
        timeRef.current.textContent = `${formatTime(video.currentTime)} / ${formatTime(duration)}`
      }
      frameId = requestAnimationFrame(paint)
    }
    frameId = requestAnimationFrame(paint)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frameId)
    }
  }, [reduceMotion])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video
        .play()
        .then(() => {
          setPlaying(true)
          setNeedsTap(false)
        })
        .catch(() => setNeedsTap(true))
    } else {
      video.pause()
      setPlaying(false)
    }
  }

  const stopPlayback = () => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = 0
    setPlaying(false)
  }

  const toggleMuted = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
  }

  const seekTo = (ratio: number) => {
    const video = videoRef.current
    if (!video || !Number.isFinite(video.duration)) return
    video.currentTime = Math.min(Math.max(ratio, 0), 1) * video.duration
  }

  return (
    <section
      id="uiux"
      aria-labelledby="uiux-heading"
      className="relative w-full max-w-[1480px] mx-auto px-6 md:px-12 lg:px-16 pt-8 pb-24 md:pb-32 text-white"
    >
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)_minmax(260px,1fr)] lg:gap-8 xl:gap-14">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[420px] lg:justify-self-end lg:pr-2"
        >
          <p className="font-mono text-[11px] tracking-[0.28em] text-white/45 uppercase">
            Latest · UI / UX SaaS
          </p>
          <h2
            id="uiux-heading"
            className="mt-5 text-[64px] sm:text-[76px] leading-[0.9] font-semibold tracking-[-0.04em]"
          >
            Agents
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/55 max-w-[360px]">
            A real-estate product designed to feel calm and transparent.
            Search a home, read the listing and move through buy, rent,
            and sell without the clutter. The walkthrough is the live
            interface.
          </p>
          <a
            href={LIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-[14px] font-medium text-black transition duration-300 hover:bg-white/90"
          >
            Open live site
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>

        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[360px]"
        >
          <div
            ref={frameRef}
            className="relative overflow-hidden rounded-[34px] border border-white/55 bg-[#f4f1ea] shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_26px_60px_rgba(0,0,0,0.5)]"
          >
            <video
              ref={videoRef}
              className="aspect-[9/16] w-full bg-[#f4f1ea] object-cover"
              src={VIDEO_SRC}
              muted={muted}
              loop
              playsInline
              preload="auto"
              onClick={togglePlayback}
            />
            <span className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-[#e4e0d6] px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-[#6d6a62] uppercase">
              Story walkthrough
            </span>
            {needsTap && (
              <button
                type="button"
                onClick={togglePlayback}
                className="absolute inset-0 flex items-center justify-center bg-black/25"
              >
                <span className="rounded-full bg-white px-4 py-2 text-[12px] font-medium text-black">
                  Play walkthrough
                </span>
              </button>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 pb-3 pt-10">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/70 text-white transition hover:bg-white/15"
              >
                {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={stopPlayback}
                aria-label="Stop walkthrough"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/70 text-white transition hover:bg-white/15"
              >
                <span className="block h-2.5 w-2.5 rounded-[2px] bg-white" />
              </button>
              <input
                ref={progressRef}
                type="range"
                min="0"
                max="1"
                step="0.001"
                defaultValue="0"
                aria-label="Walkthrough progress"
                className="walkthrough-range w-full"
                onChange={(event) => seekTo(Number(event.target.value))}
              />
              <span
                ref={timeRef}
                className="shrink-0 font-mono text-[10px] tabular-nums tracking-wide text-white/90"
              >
                0:00 / 0:30
              </span>
              <button
                type="button"
                onClick={toggleMuted}
                aria-label={muted ? 'Unmute walkthrough' : 'Mute walkthrough'}
                className="flex h-8 w-8 shrink-0 items-center justify-center text-white transition hover:text-white/70"
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="flex w-full max-w-[360px] flex-col gap-3 lg:justify-self-start">
          {notes.map((note, index) => (
            <motion.article
              key={note.label}
              variants={reveal}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: 0.7,
                delay: 0.12 + index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-[22px] border border-white/10 bg-[rgba(18,18,18,0.72)] px-5 py-4 backdrop-blur-md"
            >
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase">
                {note.label}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/55">
                {note.text}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
