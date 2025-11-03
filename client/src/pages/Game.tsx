import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { audioManager } from "@/lib/audio";
import VirtualKeyboard from "@/components/VirtualKeyboard";

type GameState = "instruction" | "form" | "waiting" | "holding" | "stopped" | "leaderboard";

export default function Game() {
  const [gameState, setGameState] = useState<GameState>("instruction");
  const [holdTime, setHoldTime] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [playerEmail, setPlayerEmail] = useState("");
  const [playerPhone, setPlayerPhone] = useState("");
  const [prizeStatus, setPrizeStatus] = useState<"main" | "consolation" | "none">("none");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recordScoreMutation = trpc.game.recordScore.useMutation();
  const leaderboardQuery = trpc.game.getLeaderboard.useQuery();
  const settingsQuery = trpc.game.getSettings.useQuery();

  // Format time display (MM:SS.mmm)
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = ms % 1000;
    
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
  };

  // Simulate proximity sensor detection
  // In production, this would receive data from Arduino via serial port
  const simulateHoldDetection = () => {
    // Resume audio context if suspended
    audioManager.resumeAudio();
    
    // Play timer start sound
    audioManager.playTimerStart();
    
    // Start background music
    audioManager.startBackgroundMusic();
    
    setGameState("holding");
    setHoldTime(0);
    
    timerRef.current = setInterval(() => {
      setHoldTime((prev) => prev + 10);
    }, 10);
  };

  const simulateReleaseDetection = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // Play timer stop sound
    audioManager.playTimerStop();
    
    // Stop background music
    audioManager.stopBackgroundMusic();
    
    setGameState("stopped");
  };

  // Handle form submission
  const handleSubmitScore = async () => {
    if (!playerName || !playerEmail || !playerPhone) {
      alert("Please fill in all fields");
      return;
    }

    // Prevent multiple submissions
    if (recordScoreMutation.isPending) {
      return;
    }

    try {
      const result = await recordScoreMutation.mutateAsync({
        playerName,
        playerEmail,
        playerPhone,
        holdTime,
      });

      setPrizeStatus(result.prizeStatus);
      
      // Play prize sound
      audioManager.playPrizeWon(result.prizeStatus === "main");
      
      // Check if it's a high score (top 3)
      const currentScores = leaderboardQuery.data || [];
      const isHighScore = currentScores.length < 3 || holdTime > (currentScores[2]?.holdTime || 0);
      
      if (isHighScore) {
        setTimeout(() => {
          audioManager.playHighScore();
        }, 1000);
      }
      
      // Refresh leaderboard
      leaderboardQuery.refetch();
      
      // Move to leaderboard after 2 seconds
      setTimeout(() => {
        setGameState("leaderboard");
      }, 2000);
    } catch (error) {
      console.error("Failed to record score:", error);
      alert("Failed to record score. Please try again.");
    }
  };

  // Reset game
  const handlePlayAgain = () => {
    setGameState("instruction");
    setHoldTime(0);
    setPlayerName("");
    setPlayerEmail("");
    setPlayerPhone("");
    setPrizeStatus("none");
  };

  // Instruction screen
  if (gameState === "instruction") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-500 to-blue-600 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 text-center">
          <h1 className="text-5xl font-bold mb-8 text-blue-600">Hold Challenge</h1>
          
          <div className="mb-8 space-y-6">
            <div className="text-2xl font-semibold text-gray-800">
              How to Play:
            </div>
            
            <div className="text-xl text-gray-700 space-y-4">
              <p>🎯 <strong>Objective:</strong> Hold the hanger for as long as you can!</p>
              
              <div className="bg-blue-50 p-6 rounded-lg">
                <p className="mb-2">⏱️ <strong>Timing:</strong></p>
                <p>The timer starts when you grab the hanger and stops when you release it.</p>
              </div>
              
              <div className="bg-green-50 p-6 rounded-lg">
                <p className="mb-2">🎁 <strong>Prizes:</strong></p>
                <p>Hold for 30+ seconds → Main Prize</p>
                <p>Hold for 15-29 seconds → Consolation Prize</p>
              </div>
              
              <p className="text-lg font-semibold text-blue-600">
                Ready to test your strength?
              </p>
            </div>
          </div>

          <Button
            onClick={() => setGameState("form")}
            size="lg"
            className="text-2xl py-8 px-12"
          >
            Start Game
          </Button>
        </Card>
      </div>
    );
  }

  // Waiting for hold detection
  if (gameState === "waiting") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-500 to-purple-600 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 text-center">
          <h2 className="text-4xl font-bold mb-8 text-purple-600">Ready?</h2>
          
          <p className="text-2xl text-gray-700 mb-8">
            Grab the hanger to start the timer!
          </p>

          <div className="space-y-4">
            <Button
              onClick={simulateHoldDetection}
              size="lg"
              className="text-xl py-6 px-12 w-full bg-green-500 hover:bg-green-600"
            >
              Simulate Hold (For Testing)
            </Button>
            
            <Button
              onClick={handlePlayAgain}
              variant="outline"
              size="lg"
              className="text-lg py-6 px-12 w-full"
            >
              Back to Instructions
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Holding - timer display
  if (gameState === "holding") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-500 to-green-600 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 text-center">
          <h2 className="text-3xl font-bold mb-8 text-green-600">Keep Holding!</h2>
          
          <div className="bg-white rounded-lg p-12 mb-8">
            <div className="text-8xl font-bold text-green-600 font-mono">
              {formatTime(holdTime)}
            </div>
          </div>

          <Button
            onClick={simulateReleaseDetection}
            size="lg"
            className="text-xl py-6 px-12 w-full bg-red-500 hover:bg-red-600"
          >
            Release (For Testing)
          </Button>
        </Card>
      </div>
    );
  }

  // Form - collect user info at the beginning
  if (gameState === "form") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-500 to-blue-600 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8">
          <h2 className="text-4xl font-bold text-center mb-8 text-blue-600">
            Enter Your Details
          </h2>

          <p className="text-xl text-gray-700 mb-8 text-center">
            Please provide your information before starting the game
          </p>

          <VirtualKeyboard
            onInputChange={(name, value) => {
              switch (name) {
                case 'name':
                  setPlayerName(value);
                  break;
                case 'email':
                  setPlayerEmail(value);
                  break;
                case 'phone':
                  setPlayerPhone(value);
                  break;
              }
            }}
            onSubmit={() => {
              if (!playerName || !playerEmail || !playerPhone) {
                alert("Please fill in all fields");
                return;
              }
              // Resume audio context on user interaction
              audioManager.resumeAudio();
              setGameState("waiting");
            }}
            disabled={gameState !== "form"}
          />

          <div className="space-y-3">
            <Button
              onClick={() => {
                if (!playerName || !playerEmail || !playerPhone) {
                  alert("Please fill in all fields");
                  return;
                }
                // Resume audio context on user interaction
                audioManager.resumeAudio();
                setGameState("waiting");
              }}
              size="lg"
              className="text-xl py-6 px-12 w-full"
            >
              Start Playing
            </Button>

            <Button
              onClick={handlePlayAgain}
              variant="outline"
              size="lg"
              className="text-lg py-6 px-12 w-full"
            >
              Back to Instructions
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Stopped - auto-submit and show result
  if (gameState === "stopped") {
    // Auto-submit score if we have player info
    if (playerName && playerEmail && playerPhone) {
      handleSubmitScore();
    }
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-500 to-orange-600 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8">
          <h2 className="text-4xl font-bold text-center mb-8 text-orange-600">
            Great Effort!
          </h2>

          <div className="bg-white rounded-lg p-8 mb-8 text-center">
            <p className="text-gray-600 mb-2">Your Hold Time:</p>
            <div className="text-6xl font-bold text-orange-600 font-mono">
              {formatTime(holdTime)}
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={handlePlayAgain}
              variant="outline"
              size="lg"
              className="text-lg py-6 px-12 w-full"
            >
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Leaderboard
  if (gameState === "leaderboard") {
    const scores = leaderboardQuery.data || [];
    const settings = settingsQuery.data;

    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-500 to-indigo-600 flex items-center justify-center p-4">
        <Card className="max-w-3xl w-full p-8">
          <h2 className="text-4xl font-bold text-center mb-8 text-indigo-600">
            🏆 Leaderboard
          </h2>

          {prizeStatus !== "none" && (
            <div className={`p-6 rounded-lg mb-8 text-center text-white text-2xl font-bold ${
              prizeStatus === "main" ? "bg-yellow-500" : "bg-blue-500"
            }`}>
              {prizeStatus === "main" 
                ? "🎉 You won the MAIN PRIZE! 🎉" 
                : "🎁 You won a CONSOLATION PRIZE! 🎁"}
            </div>
          )}

          <div className="space-y-3 mb-8">
            {scores.length === 0 ? (
              <p className="text-center text-gray-600 py-8">No scores yet. Be the first!</p>
            ) : (
              scores.map((score, index) => (
                <div
                  key={score.id}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    score.playerName === playerName
                      ? "bg-yellow-200 border-2 border-yellow-400"
                      : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-gray-600 w-12">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-800">
                        {score.playerName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {score.playerEmail}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-indigo-600 font-mono">
                      {formatTime(score.holdTime)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {score.prizeStatus === "main" ? "🎉 Main" : score.prizeStatus === "consolation" ? "🎁 Consolation" : "-"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <Button
            onClick={handlePlayAgain}
            size="lg"
            className="text-xl py-6 px-12 w-full"
          >
            Play Again
          </Button>
        </Card>
      </div>
    );
  }

  return null;
}
