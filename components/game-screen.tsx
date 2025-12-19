"use client"

import { useState, useEffect, useCallback } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import WebcamFeed from "@/components/webcam-feed"
import EmotionIndicator from "@/components/emotion-indicator"
import StoryText from "@/components/story-text"

type Emotion = "joy" | "fear" | "neutral" | "anger" | "sadness"

interface Story {
  scene: string
  character: string
  text: string
  emotion: Emotion
  nextScenes?: number[]
}

const storyDatabase: Story[] = [
  // Neutral - Starting Point (The Crossroads)
  {
    scene: "The Crossroads of Fate",
    character: "The Guide",
    text: "You stand at the edge of reality itself. Five paths stretch before you, each glowing with different energy. Your emotions will guide the way. I am here merely to watch your journey unfold.",
    emotion: "neutral",
    nextScenes: [1, 2, 3, 4, 5],
  },

  // Joy Path - Journey to Light
  {
    scene: "The Singing Forest",
    character: "Lyra the Lightkeeper",
    text: "Your smile awakens the sleeping forest! Listen - the trees hum ancient melodies! Golden fireflies swirl around you, painting trails of starlight. I haven't seen such radiance in a thousand years!",
    emotion: "joy",
    nextScenes: [6, 10],
  },
  {
    scene: "The Crystal Gardens",
    character: "Lyra the Lightkeeper",
    text: "Your joy makes the crystals sing! Each step you take causes flowers to bloom instantly beneath your feet. The garden hasn't flourished like this since the Age of Wonders. You're bringing magic back to this world!",
    emotion: "joy",
    nextScenes: [10, 0],
  },

  // Fear Path - Into the Shadows
  {
    scene: "The Whispering Depths",
    character: "The Shadowkeeper",
    text: "Fear is wise, little one. These tunnels have claimed many brave fools. But the cautious? They survive. Your trembling hands and racing heart - they're trying to save you. Will you listen, or will pride silence fear's warning?",
    emotion: "fear",
    nextScenes: [7, 11],
  },
  {
    scene: "The Chamber of Echoes",
    character: "The Shadowkeeper",
    text: "Every nightmare you've ever had whispers here. The walls breathe your deepest terrors back at you. But here's the secret - fear seen clearly loses its power. Face it now, or run forever. What will you choose?",
    emotion: "fear",
    nextScenes: [11, 0],
  },

  // Anger Path - The Forge of Will
  {
    scene: "The Burning Forge",
    character: "Karn the Unbreaking",
    text: "THAT'S the fire I want to see! Your rage burns hotter than my forge! Every injustice, every wound - let them fuel your strength! Channel that fury! The weak fear anger. The strong wield it like a sword!",
    emotion: "anger",
    nextScenes: [8, 12],
  },
  {
    scene: "The Trial of Flames",
    character: "Karn the Unbreaking",
    text: "YES! Let your anger roar! The flames part before your fury! No obstacle can withstand this storm! But remember - a fire that burns too hot consumes everything, even itself. Control it, or become ash!",
    emotion: "anger",
    nextScenes: [12, 0],
  },

  // Sadness Path - The River of Tears
  {
    scene: "The Weeping Willows",
    character: "Mirael the Rememberer",
    text: "Your tears water ancient roots. This place remembers all who've suffered and survived. Sadness isn't weakness - it's proof you loved something worth losing. Sit with me. Let the sorrow flow. Fighting it only makes it stronger.",
    emotion: "sadness",
    nextScenes: [9, 13],
  },
  {
    scene: "The Pool of Reflection",
    character: "Mirael the Rememberer",
    text: "Look into the still water. See your grief reflected back, but also your strength. You've carried this weight and kept walking. That takes a courage few possess. Your sadness is valid, and so is your resilience.",
    emotion: "sadness",
    nextScenes: [13, 0],
  },

  // Joy Advanced - The Celebration
  {
    scene: "The Festival of Dawn",
    character: "Lyra the Lightkeeper",
    text: "The entire realm celebrates your arrival! Music erupts from every stone! Your happiness has broken the ancient curse! People thought joy was lost forever, but you proved them wrong. Dance with us!",
    emotion: "joy",
    nextScenes: [14],
  },

  // Fear Advanced - The Revelation
  {
    scene: "The Truth Chamber",
    character: "The Shadowkeeper",
    text: "Your fear led you to caution, and caution led you to wisdom. In this chamber, you see the truth: fear is a guardian, not a prison. Those who ignored it fell into obvious traps. You survived because you listened.",
    emotion: "fear",
    nextScenes: [15],
  },

  // Anger Advanced - The Breaking Point
  {
    scene: "The Shattered Throne",
    character: "Karn the Unbreaking",
    text: "Your rage shattered every barrier! MAGNIFICENT! But look around - what else did it destroy? Allies? Trust? Parts of yourself? Anger is a weapon, but weapons cut both ways. The question is: was it worth it?",
    emotion: "anger",
    nextScenes: [16],
  },

  // Sadness Advanced - The Healing
  {
    scene: "The Sanctuary of Souls",
    character: "Mirael the Rememberer",
    text: "Your willingness to feel grief has opened the Sanctuary. Here, all wounds can heal - not disappear, but transform into scars that make you stronger. You've learned the hardest lesson: it's okay to not be okay.",
    emotion: "sadness",
    nextScenes: [17],
  },

  // Endings
  {
    scene: "The Summit of Light",
    character: "Lyra the Lightkeeper",
    text: "You've reached the highest peak! Your joy illuminated the path for others to follow. The world is brighter because you chose happiness even when darkness beckoned. This is your victory - genuine, hard-won joy!",
    emotion: "joy",
  },
  {
    scene: "The Watcher's Perch",
    character: "The Shadowkeeper",
    text: "Fear kept you alive when others fell. You learned to read danger, to trust your instincts, to survive. There's no shame in caution - the graveyard is full of heroes who ignored their fear. You're wiser than they were.",
    emotion: "fear",
  },
  {
    scene: "The Conqueror's Monument",
    character: "Karn the Unbreaking",
    text: "You conquered through fury! Every obstacle obliterated! But conquerors rule ruins while builders create kingdoms. Your anger won battles - will it win you a life? The choice is yours to make now.",
    emotion: "anger",
  },
  {
    scene: "The Garden of Remembrance",
    character: "Mirael the Rememberer",
    text: "Through tears and sorrow, you found profound empathy. Your sadness taught you to see others' pain, to offer comfort, to understand that everyone fights invisible battles. This compassion is your greatest strength.",
    emotion: "sadness",
  },
]

export default function GameScreen() {
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>("neutral")
  const [storyIndex, setStoryIndex] = useState(0)
  const [emotionIntensity, setEmotionIntensity] = useState(0)
  const [isListening, setIsListening] = useState(true)

  const handleEmotionDetected = useCallback((emotion: string, intensity: number) => {
    console.log("[v0] GameScreen received emotion:", emotion, "intensity:", intensity)
    setCurrentEmotion(emotion as Emotion)
    setEmotionIntensity(intensity)
  }, [])

  useEffect(() => {
    const currentStory = storyDatabase[storyIndex]

    if (currentStory.emotion !== currentEmotion && emotionIntensity > 30) {
      console.log("[v0] Emotion changed! Current story:", currentStory.emotion, "New emotion:", currentEmotion)

      const timeout = setTimeout(() => {
        setIsListening(true)

        // Check if current story has next scenes
        if (currentStory.nextScenes && currentStory.nextScenes.length > 0) {
          const emotionMatchedScene = currentStory.nextScenes.find((sceneIdx) => {
            if (sceneIdx >= 0 && sceneIdx < storyDatabase.length) {
              return storyDatabase[sceneIdx].emotion === currentEmotion
            }
            return false
          })
          if (emotionMatchedScene !== undefined) {
            console.log("[v0] Transitioning to scene:", emotionMatchedScene)
            setStoryIndex(emotionMatchedScene)
            return
          }
        }

        // Find all stories matching current emotion that we haven't visited yet
        const matchingStories = storyDatabase
          .map((story, idx) => ({ story, idx }))
          .filter(({ story, idx }) => story.emotion === currentEmotion && idx !== storyIndex)

        if (matchingStories.length > 0) {
          const randomStory = matchingStories[Math.floor(Math.random() * matchingStories.length)]
          console.log("[v0] Transitioning to random matching scene:", randomStory.idx)
          setStoryIndex(randomStory.idx)
        }
      }, 800)

      return () => clearTimeout(timeout)
    }
  }, [currentEmotion, emotionIntensity, storyIndex])

  const currentStory = storyDatabase[storyIndex]

  return (
    <div
      className={`relative min-h-screen transition-all duration-1000 ${
        currentEmotion === "fear"
          ? "bg-gradient-to-br from-destructive/20 via-background to-background"
          : currentEmotion === "joy"
            ? "bg-gradient-to-br from-warning/20 via-background to-accent/20"
            : currentEmotion === "anger"
              ? "bg-gradient-to-br from-destructive/30 via-background to-destructive/10"
              : currentEmotion === "sadness"
                ? "bg-gradient-to-br from-info/20 via-background to-background"
                : "bg-gradient-to-br from-background via-background to-muted/20"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {currentEmotion === "fear" && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.3),transparent_50%)] animate-pulse" />
        )}
        {currentEmotion === "joy" && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,200,0,0.1),transparent_50%)]" />
        )}
        {currentEmotion === "anger" && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.15),transparent_50%)] animate-pulse" />
        )}
      </div>

      <header className="relative z-10 flex items-center justify-between p-6">
        <div>
          <h1 className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-3xl font-bold text-transparent">
            EmotiVerse
          </h1>
        </div>
        <EmotionIndicator currentEmotion={currentEmotion} />
      </header>

      <div className="relative z-10 flex min-h-[calc(100vh-200px)] items-center justify-center px-4 pb-32">
        <StoryText
          scene={currentStory.scene}
          text={currentStory.text}
          emotion={currentEmotion}
          intensity={emotionIntensity}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-border/50 bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-start gap-4 p-6">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-xl text-primary-foreground">
              {currentStory.character.charAt(0)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="mb-2 flex items-center gap-3">
              <h3 className="font-semibold text-foreground">{currentStory.character}</h3>
              {isListening && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  Listening to your emotions...
                </div>
              )}
            </div>
            <p className="text-balance leading-relaxed text-foreground">{currentStory.text}</p>
            <div className="mt-2 text-xs text-muted-foreground">
              Current: {currentEmotion} ({emotionIntensity.toFixed(0)}%) | Scene: {storyIndex}
            </div>
          </div>

          <WebcamFeed onEmotionDetected={handleEmotionDetected} />
        </div>
      </div>
    </div>
  )
}
