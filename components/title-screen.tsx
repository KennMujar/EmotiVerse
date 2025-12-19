"use client"

import { Button } from "@/components/ui/button"

interface TitleScreenProps {
  onStart: () => void
}

export default function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-accent/10 px-4">
      <div className="w-full max-w-2xl text-center">
        <h1 className="mb-4 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-6xl font-bold text-transparent md:text-7xl">
          EmotiVerse
        </h1>
        <p className="mb-12 text-xl text-muted-foreground">A story that reads your emotions</p>

        <div className="mx-auto max-w-md rounded-xl border border-border/50 bg-card/50 p-8 backdrop-blur-sm">
          <h2 className="mb-6 text-2xl font-semibold text-foreground">How it works</h2>

          <ol className="mb-8 space-y-4 text-left">
            <li className="flex gap-3">
              <span className="font-mono text-lg text-primary">1.</span>
              <span className="text-muted-foreground">Allow camera access to detect your facial expressions</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-lg text-primary">2.</span>
              <span className="text-muted-foreground">Your emotions shape the story in real-time</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-lg text-primary">3.</span>
              <span className="text-muted-foreground">Experience a unique narrative based on your feelings</span>
            </li>
          </ol>

          <Button
            onClick={onStart}
            size="lg"
            className="w-full bg-gradient-to-r from-primary via-accent to-secondary text-lg font-semibold text-primary-foreground transition-all hover:scale-105"
          >
            Start Your Story
          </Button>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">Your emotions are private and never stored</p>
      </div>
    </div>
  )
}
