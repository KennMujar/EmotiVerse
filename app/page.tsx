"use client"

import { useState } from "react"
import TitleScreen from "@/components/title-screen"
import GameScreen from "@/components/game-screen"

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false)

  return (
    <main className="min-h-screen">
      {!gameStarted ? <TitleScreen onStart={() => setGameStarted(true)} /> : <GameScreen />}
    </main>
  )
}
