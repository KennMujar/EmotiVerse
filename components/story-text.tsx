"use client"

import { useEffect, useState } from "react"

type Emotion = "joy" | "fear" | "neutral" | "anger" | "sadness"

interface StoryTextProps {
  scene: string
  text: string
  emotion: Emotion
  intensity: number
}

export default function StoryText({ scene, text, emotion, intensity }: StoryTextProps) {
  const [displayedText, setDisplayedText] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    setDisplayedText("")
    setCurrentIndex(0)
  }, [text])

  useEffect(() => {
    if (currentIndex < text.length) {
      const typingSpeed = emotion === "fear" ? 50 : emotion === "sadness" ? 40 : emotion === "anger" ? 20 : 30

      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex])
        setCurrentIndex((prev) => prev + 1)
      }, typingSpeed)
      return () => clearTimeout(timeout)
    }
  }, [currentIndex, text, emotion])

  return (
    <div className="w-full max-w-3xl space-y-6 text-center">
      {/* Scene Label */}
      <div className="animate-in fade-in slide-in-from-top-4 inline-block rounded-lg border border-border bg-card/80 px-4 py-2 backdrop-blur-sm duration-500">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">Scene</div>
        <div className="text-lg font-semibold text-primary">{scene}</div>
      </div>

      {/* Central Story Display */}
      <div
        className={`animate-in fade-in zoom-in-95 relative rounded-2xl border-4 p-12 backdrop-blur-md duration-700 ${
          emotion === "fear"
            ? "border-destructive/30 bg-destructive/10 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
            : emotion === "joy"
              ? "border-warning/30 bg-warning/10 shadow-[0_0_30px_rgba(251,191,36,0.3)]"
              : emotion === "anger"
                ? "border-destructive/50 bg-destructive/20 shadow-[0_0_30px_rgba(239,68,68,0.4)]"
                : emotion === "sadness"
                  ? "border-info/30 bg-info/10 shadow-[0_0_30px_rgba(59,130,246,0.3)]"
                  : "border-border bg-card/50"
        }`}
      >
        {/* Emotion Indicator */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="animate-in zoom-in text-6xl duration-500">
            {emotion === "joy"
              ? "😊"
              : emotion === "fear"
                ? "😨"
                : emotion === "anger"
                  ? "😡"
                  : emotion === "sadness"
                    ? "😢"
                    : "😐"}
          </span>
          <div className="text-center">
            <div className="text-sm capitalize text-muted-foreground">{emotion}</div>
            <div className="text-xs text-muted-foreground">{Math.round(intensity)}% Intensity</div>
          </div>
        </div>

        {/* Animated Story Text */}
        <p className="text-pretty text-2xl leading-relaxed text-foreground">
          {displayedText}
          {currentIndex < text.length && <span className="animate-pulse">|</span>}
        </p>
      </div>

      {/* Emotion Bar */}
      <div className="animate-in fade-in slide-in-from-bottom-4 mx-auto w-64 duration-700">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Emotion Intensity</span>
          <span>{Math.round(intensity)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full transition-all duration-500 ${
              emotion === "fear"
                ? "bg-destructive"
                : emotion === "joy"
                  ? "bg-warning"
                  : emotion === "anger"
                    ? "bg-destructive"
                    : emotion === "sadness"
                      ? "bg-info"
                      : "bg-muted-foreground"
            }`}
            style={{ width: `${Math.min(intensity, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
