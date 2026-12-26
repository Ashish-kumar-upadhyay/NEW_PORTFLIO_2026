'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react'

const LIVE_URL = 'https://real-state-nu-six.vercel.app/'
const NOAMANI_URL = 'https://www.noamani.com/'
const PROJECT_VIDEOS = {
  realEstate: [
    encodeURI('/assets/uiux/real_estate_story_walkthrough (1).mp4'),
    '/assets/uiux/P5.mp4',
    '/assets/uiux/P4.mp4',
    '/assets/uiux/P3.mp4',
    '/assets/uiux/P2.mp4',
  ],
  busBooking: ['/assets/uiux/PP1.mp4'],
  noamani: ['/assets/uiux/Noamani_1080p.mp4'],
}

type ProjectKey = keyof typeof PROJECT_VIDEOS

const projectNotes = {
  realEstate: [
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
  ],
  busBooking: [
    {
      label: 'Search',
      text: 'Find the right route and departure time with less friction.',
    },
    {
      label: 'Seats',
      text: 'Choose a seat and review trip details before checkout.',
    },
    {
      label: 'Booking',
      text: 'Keep ticket booking clear from selection through confirmation.',
    },
  ],
  noamani: [
    {
      label: 'Discovery',
      text: 'Luxury fragrance products presented in a polished, immersive storefront.',
    },
    {
      label: 'Collection',
      text: 'Browse perfume editions with clear variants and premium product details.',
    },
    {
      label: 'Shopping',
      text: 'A smooth e-commerce flow from product selection to checkout.',
    },
  ],
}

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
  const playAfterChangeRef = useRef(false)
  const reduceMotion = useReducedMotion()
  const progressRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const [selectedProject, setSelectedProject] = useState<ProjectKey>('realEstate')
  const [videoIndex, setVideoIndex] = useState(0)
  const [needsTap, setNeedsTap] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const selectedVideos = PROJECT_VIDEOS[selectedProject]
  const currentNotes = projectNotes[selectedProject]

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

    const shouldPlayAfterChange = playAfterChangeRef.current
    playAfterChangeRef.current = false

    if (reduceMotion && !shouldPlayAfterChange) {
      video.pause()
      return
    }

    if (shouldPlayAfterChange) play()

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
  }, [reduceMotion, selectedProject, videoIndex])

  const changeVideo = (direction: -1 | 1) => {
    videoRef.current?.pause()
    setVideoIndex(
      (current) => (current + direction + selectedVideos.length) % selectedVideos.length
    )
    setNeedsTap(false)
    setPlaying(false)
    if (progressRef.current) progressRef.current.value = '0'
  }

  const selectProject = (project: ProjectKey) => {
    if (selectedProject === project && videoIndex === 0) {
      const video = videoRef.current
      if (!video) return
      video.currentTime = 0
      video
        .play()
        .then(() => {
          setPlaying(true)
          setNeedsTap(false)
        })
        .catch(() => setNeedsTap(true))
      return
    }

    videoRef.current?.pause()
    playAfterChangeRef.current = true
    setSelectedProject(project)
    setVideoIndex(0)
    setNeedsTap(false)
    setPlaying(false)
    if (progressRef.current) progressRef.current.value = '0'
  }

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
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)_minmax(260px,1fr)] lg:gap-8 xl:gap-14">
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
            {selectedProject === 'realEstate'
              ? 'Agents'
              : selectedProject === 'busBooking'
                ? 'Bus Booking'
                : 'Noamani'}
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/55 max-w-[360px]">
            {selectedProject === 'realEstate'
              ? 'A real-estate product designed to feel calm and transparent. Search a home, read the listing and move through buy, rent, and sell without the clutter. The walkthrough is the live interface.'
              : selectedProject === 'busBooking'
                ? 'A bus-booking experience designed to make route discovery, seat selection, and ticket booking feel simple and clear.'
                : 'A premium fragrance shopping experience created for Noamani, combining elegant product discovery, clear collections, and a polished e-commerce flow.'}
          </p>
          {(selectedProject === 'realEstate' || selectedProject === 'noamani') && (
            <a
              href={selectedProject === 'realEstate' ? LIVE_URL : NOAMANI_URL}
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
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={selectedProject === 'realEstate'}
              onClick={() => selectProject('realEstate')}
              className={`rounded-full border px-4 py-2.5 text-[12px] font-medium transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                selectedProject === 'realEstate'
                  ? 'border-white bg-white text-black'
                  : 'border-white/15 bg-white/[0.04] text-white/70 hover:border-white/35 hover:text-white'
              }`}
            >
              Real Estate
            </button>
            <button
              type="button"
              aria-pressed={selectedProject === 'busBooking'}
              onClick={() => selectProject('busBooking')}
              className={`rounded-full border px-4 py-2.5 text-[12px] font-medium transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                selectedProject === 'busBooking'
                  ? 'border-white bg-white text-black'
                  : 'border-white/15 bg-white/[0.04] text-white/70 hover:border-white/35 hover:text-white'
              }`}
            >
              Bus Booking
            </button>
            <button
              type="button"
              aria-pressed={selectedProject === 'noamani'}
              onClick={() => selectProject('noamani')}
              className={`rounded-full border px-4 py-2.5 text-[12px] font-medium transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                selectedProject === 'noamani'
                  ? 'border-white bg-white text-black'
                  : 'border-white/15 bg-white/[0.04] text-white/70 hover:border-white/35 hover:text-white'
              }`}
            >
              Noamani
            </button>
          </div>
        </motion.div>

        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[330px]"
        >
          <div
            ref={frameRef}
            className="relative rounded-[38px] border border-white/25 bg-[#111] p-2.5 shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_26px_60px_rgba(0,0,0,0.5)]"
          >
            <div className="relative overflow-hidden rounded-[29px] bg-[#f4f1ea]">
              <motion.video
                key={`${selectedProject}-${videoIndex}`}
                ref={videoRef}
                initial={{ opacity: 0.65 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="aspect-[9/16] w-full bg-[#f4f1ea] object-cover"
                src={selectedVideos[videoIndex]}
                muted={muted}
                loop
                playsInline
                preload="auto"
                onClick={togglePlayback}
              />
              <span className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-[#e4e0d6]/90 px-3 py-1 font-mono text-[9px] tracking-[0.22em] text-[#6d6a62] uppercase">
                {selectedProject === 'realEstate'
                  ? 'Story walkthrough'
                  : selectedProject === 'busBooking'
                    ? 'Bus booking walkthrough'
                    : 'Noamani walkthrough'}
              </span>
              {selectedVideos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => changeVideo(-1)}
                    aria-label="Show previous walkthrough"
                    className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/35 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <button
                    type="button"
                    onClick={() => changeVideo(1)}
                    aria-label="Show next walkthrough"
                    className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/35 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronRight size={19} />
                  </button>
                </>
              )}
              {(needsTap || reduceMotion) && (
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="absolute inset-0 z-[5] flex items-center justify-center bg-black/25"
                >
                  <span className="rounded-full bg-white px-4 py-2 text-[12px] font-medium text-black">
                    Play walkthrough
                  </span>
                </button>
              )}
              <div className="absolute inset-x-0 bottom-0 z-[6] flex items-center gap-2 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-2.5 pb-2.5 pt-10">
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
          </div>
        </motion.div>

        <div className="flex w-full max-w-[360px] flex-col gap-3 lg:justify-self-start">
          {currentNotes.map((note, index) => (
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
