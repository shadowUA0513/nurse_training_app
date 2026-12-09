import { useEffect, useRef } from 'react'
import { Alert, AspectRatio, Group, Progress, SegmentedControl, Stack, Text } from '@mantine/core'
import { IconCircleCheck, IconInfoCircle } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { catalogApi } from '../api'
import { API_URL } from '../api/client'
import type { Lang, ProgressResponse } from '../api/types'
import { useAuth } from '../store/auth'
import QueryState from './QueryState'

// Bunny Stream player.js (https://docs.bunny.net/docs/playerjs)
const PLAYERJS_SRC = 'https://assets.mediadelivery.net/playerjs/player-0.1.0.min.js'
type PlayerJs = {
  on: (event: string, cb: (data?: { seconds: number; duration: number }) => void) => void
  setCurrentTime: (sec: number) => void
}
declare global {
  interface Window {
    playerjs?: { Player: new (el: HTMLIFrameElement) => PlayerJs }
  }
}
let playerJsLoading: Promise<void> | null = null
function loadPlayerJs() {
  if (window.playerjs) return Promise.resolve()
  playerJsLoading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = PLAYERJS_SRC
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('playerjs'))
    document.head.appendChild(s)
  })
  return playerJsLoading
}

const HEARTBEAT_SEC = 15

/**
 * Plays the lesson video and reports watched intervals (heartbeats) to the API.
 * `video_watched` turns true at 90% coverage, which unlocks the lesson test.
 */
export default function BunnyPlayer({
  lessonId,
  langs,
  lang,
  onLangChange,
  watchedPct,
  onProgress,
}: {
  lessonId: string
  langs: Lang[]
  lang: Lang
  onLangChange: (l: Lang) => void
  watchedPct: number
  onProgress: (p: ProgressResponse) => void
}) {
  const { t } = useTranslation()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const onProgressRef = useRef(onProgress)
  useEffect(() => {
    onProgressRef.current = onProgress
  })

  const q = useQuery({
    queryKey: ['playback', lessonId, lang],
    queryFn: () => catalogApi.playback(lessonId, lang),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  })
  const pb = q.data
  const refetch = q.refetch

  // Signed URL expires: fetch a new one just before.
  useEffect(() => {
    if (!pb) return
    const ms = new Date(pb.expires_at).getTime() - Date.now() - 30_000
    const id = setTimeout(() => refetch(), Math.max(ms, 5_000))
    return () => clearTimeout(id)
  }, [pb, refetch])

  // Heartbeats via player.js.
  useEffect(() => {
    if (!pb || !iframeRef.current) return
    const iframe = iframeRef.current
    let disposed = false
    let segStart: number | null = null
    let last = 0
    let playing = false

    const send = (from: number, to: number, keepalive = false) => {
      if (to - from < 0.5) return
      const body = { video_id: pb.video_id, from_sec: Math.round(from * 10) / 10, to_sec: Math.round(to * 10) / 10 }
      if (keepalive) {
        // Page is closing: fetch with keepalive (sendBeacon cannot send the auth header).
        const token = useAuth.getState().accessToken
        fetch(`${API_URL}/lessons/${lessonId}/progress`, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify(body),
        }).catch(() => undefined)
        return
      }
      catalogApi
        .progress(lessonId, body)
        .then((r) => onProgressRef.current(r))
        .catch(() => undefined)
    }
    const flush = (keepalive = false) => {
      if (segStart !== null) send(segStart, last, keepalive)
      segStart = playing ? last : null
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush(true)
    }

    loadPlayerJs()
      .then(() => {
        if (disposed || !window.playerjs) return
        const player = new window.playerjs.Player(iframe)
        player.on('ready', () => {
          if (pb.resume_from_sec > 5 && !pb.video_watched) player.setCurrentTime(pb.resume_from_sec)
          player.on('play', () => {
            playing = true
            segStart = last
          })
          player.on('pause', () => {
            flush()
            playing = false
            segStart = null
          })
          player.on('ended', () => {
            flush()
            playing = false
            segStart = null
          })
          player.on('timeupdate', (d) => {
            if (!d) return
            const now = d.seconds
            // A jump means a seek: close the interval and start a new one from the new position.
            if (segStart !== null && (now < last - 1 || now > last + 3)) {
              send(segStart, last)
              segStart = now
            }
            if (playing && segStart === null) segStart = now
            last = now
            if (segStart !== null && last - segStart >= HEARTBEAT_SEC) {
              send(segStart, last)
              segStart = last
            }
          })
        })
      })
      .catch(() => undefined)

    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onHide)
    return () => {
      disposed = true
      flush(true)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onHide)
    }
  }, [pb, lessonId])

  return (
    <Stack gap="sm">
      {langs.length > 1 && (
        <Group justify="flex-end">
          <SegmentedControl
            size="xs"
            value={lang}
            onChange={(v) => onLangChange(v as Lang)}
            data={langs.map((l) => ({ value: l, label: l === 'uz' ? 'O‘zbekcha' : 'Русский' }))}
          />
        </Group>
      )}
      <AspectRatio ratio={16 / 9} style={{ borderRadius: 16, overflow: 'hidden', background: '#292640', position: 'relative' }}>
        {pb ? (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <iframe
              key={pb.embed_url}
              ref={iframeRef}
              src={pb.embed_url}
              style={{ border: 0, width: '100%', height: '100%' }}
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
            {pb.watermark_text && (
              <span
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 14,
                  fontSize: 12,
                  color: 'rgba(255,255,255,0.35)',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              >
                {pb.watermark_text}
              </span>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', placeItems: 'center', padding: 16 }}>
            <QueryState error={q.error} onRetry={refetch} />
          </div>
        )}
      </AspectRatio>
      {pb?.is_fallback && (
        <Alert variant="light" color="warning" icon={<IconInfoCircle />} p="xs">
          <Text size="sm">{t('lesson.fallback')}</Text>
        </Alert>
      )}
      <Group gap="sm" wrap="nowrap">
        {watchedPct >= 90 ? (
          <Group gap={6} c="success.7">
            <IconCircleCheck size={18} />
            <Text size="sm" fw={600}>
              {t('lesson.videoWatched')}
            </Text>
          </Group>
        ) : (
          <>
            <Progress value={watchedPct} size="sm" radius="xl" style={{ flex: 1 }} />
            <Text size="xs" c="dimmed" w={110} ta="right">
              {t('lesson.watched', { pct: Math.round(watchedPct) })}
            </Text>
          </>
        )}
      </Group>
    </Stack>
  )
}
