import { Smile, Frown, Meh, Angry, CloudRain } from "lucide-react"

type Emotion = "joy" | "fear" | "neutral" | "anger" | "sadness"

interface EmotionIndicatorProps {
  currentEmotion: Emotion
}

const emotionConfig = {
  joy: { icon: Smile, label: "Happy", color: "text-warning" },
  fear: { icon: Frown, label: "Fear", color: "text-destructive" },
  neutral: { icon: Meh, label: "Neutral", color: "text-muted-foreground" },
  anger: { icon: Angry, label: "Anger", color: "text-destructive" },
  sadness: { icon: CloudRain, label: "Sadness", color: "text-info" },
}

export default function EmotionIndicator({ currentEmotion }: EmotionIndicatorProps) {
  return (
    <div className="flex items-center gap-3">
      {Object.entries(emotionConfig).map(([emotion, config]) => {
        const Icon = config.icon
        const isActive = emotion === currentEmotion
        return (
          <button
            key={emotion}
            className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
              isActive ? "scale-110 border-primary bg-primary/20 shadow-lg" : "border-border bg-muted/50 opacity-50"
            }`}
            title={config.label}
          >
            <Icon className={`h-6 w-6 ${isActive ? config.color : "text-muted-foreground"}`} />
          </button>
        )
      })}
    </div>
  )
}
