"use client"

import { useEffect, useRef, useState } from "react"
import { Camera } from "lucide-react"

interface WebcamFeedProps {
  onEmotionDetected?: (emotion: string, intensity: number) => void
}

export default function WebcamFeed({ onEmotionDetected }: WebcamFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [error, setError] = useState<string>("")
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const [detectedEmotion, setDetectedEmotion] = useState<string>("neutral")
  const [mounted, setMounted] = useState(false)
  const emotionHistoryRef = useRef<string[]>([])
  const baselineRef = useRef<{ brightness: number; saturation: number; red: number } | null>(null)
  const frameCountRef = useRef(0)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!cameraEnabled || !videoRef.current) return

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setError("")
        console.log("[v0] Camera started successfully")
      } catch (err) {
        console.error("[v0] Failed to access webcam:", err)
        setError("Camera access denied. Please allow camera access.")
      }
    }

    startVideo()

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [cameraEnabled])

  useEffect(() => {
    if (!cameraEnabled || !videoRef.current || !canvasRef.current) {
      return
    }

    const detectEmotions = () => {
      if (!videoRef.current || !canvasRef.current || videoRef.current.readyState !== 4) {
        return
      }

      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d", { willReadFrequently: true })

      if (!ctx) return

      try {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

        const centerX = canvas.width / 2
        const centerY = canvas.height / 2
        const sampleWidth = Math.min(200, canvas.width * 0.4)
        const sampleHeight = Math.min(200, canvas.height * 0.4)

        const imageData = ctx.getImageData(
          centerX - sampleWidth / 2,
          centerY - sampleHeight / 2,
          sampleWidth,
          sampleHeight,
        )

        const pixels = imageData.data
        let totalBrightness = 0
        let totalSaturation = 0
        let redSum = 0
        let greenSum = 0
        let blueSum = 0
        const pixelCount = pixels.length / 4

        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]

          redSum += r
          greenSum += g
          blueSum += b

          const brightness = 0.299 * r + 0.587 * g + 0.114 * b
          totalBrightness += brightness

          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const saturation = max === 0 ? 0 : (max - min) / max
          totalSaturation += saturation
        }

        const avgBrightness = totalBrightness / pixelCount
        const avgSaturation = totalSaturation / pixelCount
        const avgRed = redSum / pixelCount
        const avgGreen = greenSum / pixelCount
        const avgBlue = blueSum / pixelCount

        frameCountRef.current++
        if (frameCountRef.current <= 5) {
          if (!baselineRef.current) {
            baselineRef.current = { brightness: avgBrightness, saturation: avgSaturation, red: avgRed }
          } else {
            baselineRef.current.brightness = (baselineRef.current.brightness + avgBrightness) / 2
            baselineRef.current.saturation = (baselineRef.current.saturation + avgSaturation) / 2
            baselineRef.current.red = (baselineRef.current.red + avgRed) / 2
          }
          return
        }

        const baseline = baselineRef.current || { brightness: avgBrightness, saturation: avgSaturation, red: avgRed }

        const topHalf = ctx.getImageData(
          centerX - sampleWidth / 2,
          centerY - sampleHeight / 2,
          sampleWidth,
          sampleHeight / 3,
        )
        const bottomHalf = ctx.getImageData(centerX - sampleWidth / 2, centerY, sampleWidth, sampleHeight / 3)

        let topBrightness = 0
        let bottomBrightness = 0

        for (let i = 0; i < topHalf.data.length; i += 4) {
          topBrightness += 0.299 * topHalf.data[i] + 0.587 * topHalf.data[i + 1] + 0.114 * topHalf.data[i + 2]
        }
        for (let i = 0; i < bottomHalf.data.length; i += 4) {
          bottomBrightness +=
            0.299 * bottomHalf.data[i] + 0.587 * bottomHalf.data[i + 1] + 0.114 * bottomHalf.data[i + 2]
        }

        const topAvg = topBrightness / (topHalf.data.length / 4)
        const bottomAvg = bottomBrightness / (bottomHalf.data.length / 4)
        const brightnessRatio = bottomAvg / (topAvg + 1)

        const brightnessDelta = avgBrightness - baseline.brightness
        const saturationDelta = avgSaturation - baseline.saturation
        const redDelta = avgRed - baseline.red

        console.log("[v0] Face analysis:", {
          brightness: avgBrightness.toFixed(1),
          brightnessDelta: brightnessDelta.toFixed(1),
          saturation: avgSaturation.toFixed(3),
          brightnessRatio: brightnessRatio.toFixed(3),
          redDelta: redDelta.toFixed(1),
          avgRed: avgRed.toFixed(1),
          avgGreen: avgGreen.toFixed(1),
        })

        let emotion = "neutral"
        let intensity = 50
        const emotionScores = {
          joy: 0,
          sadness: 0,
          anger: 0,
          fear: 0,
          neutral: 50,
        }

        if (brightnessRatio > 1.02) {
          emotionScores.joy += (brightnessRatio - 1.02) * 500
        }
        if (saturationDelta > 0.02) {
          emotionScores.joy += saturationDelta * 300
        }
        if (avgSaturation > 0.15) {
          emotionScores.joy += 20
        }

        if (brightnessDelta < -10) {
          emotionScores.sadness += Math.abs(brightnessDelta) * 2
        }
        if (avgSaturation < 0.12) {
          emotionScores.sadness += 25
        }
        if (brightnessRatio < 0.98) {
          emotionScores.sadness += (0.98 - brightnessRatio) * 200
        }
        if (avgBrightness < 110) {
          emotionScores.sadness += (110 - avgBrightness) * 0.8
        }

        if (redDelta > 5) {
          emotionScores.anger += redDelta * 4
        }
        if (avgRed > avgGreen + 5) {
          emotionScores.anger += (avgRed - avgGreen) * 3
        }
        if (brightnessRatio < 0.99 && avgSaturation > 0.12) {
          emotionScores.anger += 25
        }
        if (avgRed > 130) {
          emotionScores.anger += (avgRed - 130) * 2
        }

        if (brightnessDelta > 15) {
          emotionScores.fear += brightnessDelta * 2
        }
        if (avgBrightness > 135) {
          emotionScores.fear += (avgBrightness - 135) * 1.5
        }
        if (topAvg > 140 && brightnessRatio < 0.96) {
          emotionScores.fear += 30
        }
        if (avgSaturation < 0.13 && avgBrightness > 125) {
          emotionScores.fear += 20
        }

        const maxScore = Math.max(...Object.values(emotionScores))
        const detectedEmotionEntry = Object.entries(emotionScores).find(([, score]) => score === maxScore)

        if (detectedEmotionEntry) {
          emotion = detectedEmotionEntry[0]
          intensity = Math.min(95, Math.max(40, maxScore))
        }

        console.log("[v0] Emotion scores:", {
          joy: emotionScores.joy.toFixed(1),
          sadness: emotionScores.sadness.toFixed(1),
          anger: emotionScores.anger.toFixed(1),
          fear: emotionScores.fear.toFixed(1),
          neutral: emotionScores.neutral.toFixed(1),
        })
        console.log(`[v0] 🎭 Detected: ${emotion.toUpperCase()} (${intensity.toFixed(0)}%)`)

        emotionHistoryRef.current.push(emotion)
        if (emotionHistoryRef.current.length > 3) {
          emotionHistoryRef.current.shift()
        }

        const emotionCounts = emotionHistoryRef.current.reduce(
          (acc, e) => {
            acc[e] = (acc[e] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const smoothedEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0][0]

        setDetectedEmotion(smoothedEmotion)
        if (onEmotionDetected) {
          onEmotionDetected(smoothedEmotion, intensity)
        }
      } catch (err) {
        console.error("[v0] Emotion detection error:", err)
      }
    }

    const startDetection = () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        console.log("[v0] Starting emotion detection (300ms interval)")
        frameCountRef.current = 0
        baselineRef.current = null
        detectionIntervalRef.current = setInterval(detectEmotions, 300)
        detectEmotions()
      } else {
        setTimeout(startDetection, 100)
      }
    }

    startDetection()

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
        detectionIntervalRef.current = null
      }
    }
  }, [cameraEnabled, onEmotionDetected])

  if (!mounted) {
    return null
  }

  return (
    <>
      <canvas ref={canvasRef} className="hidden" />
      <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-xl border-2 border-border bg-muted">
        {cameraEnabled ? (
          <div className="flex h-full items-center justify-center">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  videoRef.current.play()
                }
              }}
            />
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
            <Camera className="h-8 w-8 text-muted-foreground" />
            <button
              onClick={() => setCameraEnabled(true)}
              className="text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              Enable Camera
            </button>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        )}
        <div className="absolute bottom-1 left-1 right-1 rounded bg-background/80 px-2 py-1 text-center text-xs font-medium text-foreground">
          {cameraEnabled ? detectedEmotion : "Your Face"}
        </div>
      </div>
    </>
  )
}
