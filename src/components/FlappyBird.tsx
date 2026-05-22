import { useEffect, useRef, useCallback } from "react";

const WIDTH = 400;
const HEIGHT = 600;
const BIRD_RADIUS = 20;
const GRAVITY = 0.5;
const JUMP_POWER = -8;
const PIPE_WIDTH = 70;
const PIPE_GAP = 170;
const BASE_PIPE_SPEED = 4;

type Pipe = { x: number; top: number; bottom: number; passed: boolean };

type GameState = {
  birdY: number;
  birdVelocity: number;
  pipes: Pipe[];
  score: number;
  highScore: number;
  level: number;
  pipeSpeed: number;
  gameStarted: boolean;
  gameOver: boolean;
};

function createPipe(): Pipe {
  const top = Math.floor(Math.random() * (400 - 120 + 1)) + 120;
  return { x: WIDTH, top, bottom: top + PIPE_GAP, passed: false };
}

function initialState(highScore: number): GameState {
  return {
    birdY: HEIGHT / 2,
    birdVelocity: 0,
    pipes: [createPipe()],
    score: 0,
    highScore,
    level: 1,
    pipeSpeed: BASE_PIPE_SPEED,
    gameStarted: false,
    gameOver: false,
  };
}

export default function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(initialState(0));
  const animRef = useRef<number>(0);
  const highScoreLoadedRef = useRef(false);

  // Fetch persisted high score on mount
  useEffect(() => {
    fetch("/api/high-score")
      .then((r) => r.json())
      .then((data) => {
        stateRef.current.highScore = data.high_score ?? 0;
        highScoreLoadedRef.current = true;
      })
      .catch(() => {
        highScoreLoadedRef.current = true;
      });
  }, []);

  const saveHighScore = useCallback((score: number) => {
    fetch("/api/high-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score }),
    }).catch(() => {});
  }, []);

  const reset = useCallback(() => {
    const hs = stateRef.current.highScore;
    stateRef.current = initialState(hs);
  }, []);

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (!s.gameStarted) s.gameStarted = true;
    if (s.gameOver) reset();
    stateRef.current.birdVelocity = JUMP_POWER;
  }, [reset]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    function drawRoundedRect(
      x: number, y: number, w: number, h: number, r: number, color: string
    ) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    }

    function drawBird(x: number, y: number) {
      // Body
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.arc(x, y, BIRD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      // Eye
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x + 8, y - 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1a2e";
      ctx.beginPath();
      ctx.arc(x + 10, y - 6, 3, 0, Math.PI * 2);
      ctx.fill();
      // Beak
      ctx.fillStyle = "#FF8C00";
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 2);
      ctx.lineTo(x + 26, y - 2);
      ctx.lineTo(x + 16, y + 8);
      ctx.closePath();
      ctx.fill();
      // Wing
      ctx.fillStyle = "#FFC200";
      ctx.beginPath();
      ctx.ellipse(x - 4, y + 8, 10, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawPipe(pipe: Pipe) {
      const grad = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
      grad.addColorStop(0, "#2ecc40");
      grad.addColorStop(0.5, "#27ae60");
      grad.addColorStop(1, "#1a7a3c");
      ctx.fillStyle = grad;

      // Top pipe
      drawRoundedRect(pipe.x, 0, PIPE_WIDTH, pipe.top, [0, 0, 8, 8], "#27ae60");
      // Top pipe cap
      drawRoundedRect(pipe.x - 5, pipe.top - 24, PIPE_WIDTH + 10, 24, [0, 0, 6, 6], "#2ecc40");

      // Bottom pipe
      drawRoundedRect(
        pipe.x, pipe.bottom, PIPE_WIDTH, HEIGHT - pipe.bottom, [8, 8, 0, 0], "#27ae60"
      );
      // Bottom pipe cap
      drawRoundedRect(pipe.x - 5, pipe.bottom, PIPE_WIDTH + 10, 24, [6, 6, 0, 0], "#2ecc40");
    }

    function drawBackground() {
      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      skyGrad.addColorStop(0, "#87CEEB");
      skyGrad.addColorStop(1, "#c9e8f7");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Ground
      ctx.fillStyle = "#8B6914";
      ctx.fillRect(0, HEIGHT - 30, WIDTH, 30);
      ctx.fillStyle = "#5a8a1c";
      ctx.fillRect(0, HEIGHT - 35, WIDTH, 10);
    }

    function drawUI(s: GameState) {
      ctx.shadowBlur = 4;
      ctx.shadowColor = "rgba(0,0,0,0.4)";

      ctx.fillStyle = "#fff";
      ctx.font = "bold 28px Arial";
      ctx.fillText(`Score: ${s.score}`, 20, 42);

      ctx.font = "bold 22px Arial";
      ctx.fillText(`Level: ${s.level}`, 20, 74);

      ctx.font = "18px Arial";
      ctx.fillText(`Best: ${s.highScore}`, 20, 104);

      ctx.shadowBlur = 0;
    }

    function drawStartScreen() {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.fillStyle = "#fff";
      ctx.font = "bold 36px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Flappy Bird", WIDTH / 2, HEIGHT / 2 - 60);

      ctx.font = "22px Arial";
      ctx.fillText("Press SPACE or Tap to Start", WIDTH / 2, HEIGHT / 2);

      ctx.font = "16px Arial";
      ctx.fillStyle = "#ffe";
      ctx.fillText("Avoid the pipes!", WIDTH / 2, HEIGHT / 2 + 36);
      ctx.textAlign = "left";
    }

    function drawGameOver(s: GameState) {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.textAlign = "center";

      // Panel
      drawRoundedRect(WIDTH / 2 - 140, HEIGHT / 2 - 90, 280, 180, 16, "rgba(255,255,255,0.95)");

      ctx.fillStyle = "#e74c3c";
      ctx.font = "bold 36px Arial";
      ctx.fillText("GAME OVER", WIDTH / 2, HEIGHT / 2 - 44);

      ctx.fillStyle = "#333";
      ctx.font = "22px Arial";
      ctx.fillText(`Score: ${s.score}`, WIDTH / 2, HEIGHT / 2 - 6);
      ctx.fillText(`Best: ${s.highScore}`, WIDTH / 2, HEIGHT / 2 + 28);

      ctx.fillStyle = "#27ae60";
      ctx.font = "18px Arial";
      ctx.fillText("Press SPACE or Tap to Retry", WIDTH / 2, HEIGHT / 2 + 66);

      ctx.textAlign = "left";
    }

    function tick() {
      const s = stateRef.current;

      drawBackground();

      if (s.gameStarted && !s.gameOver) {
        s.birdVelocity += GRAVITY;
        s.birdY += s.birdVelocity;

        for (const pipe of s.pipes) {
          pipe.x -= s.pipeSpeed;
          if (!pipe.passed && pipe.x < 80) {
            pipe.passed = true;
            s.score += 1;
            if (s.score % 5 === 0) {
              s.level += 1;
              s.pipeSpeed += 0.5;
            }
          }
        }

        if (s.pipes[s.pipes.length - 1].x < WIDTH - 220) {
          s.pipes.push(createPipe());
        }
        s.pipes = s.pipes.filter((p) => p.x > -PIPE_WIDTH);

        // Collision
        for (const pipe of s.pipes) {
          if (
            80 + BIRD_RADIUS > pipe.x &&
            80 - BIRD_RADIUS < pipe.x + PIPE_WIDTH
          ) {
            if (
              s.birdY - BIRD_RADIUS < pipe.top ||
              s.birdY + BIRD_RADIUS > pipe.bottom
            ) {
              s.gameOver = true;
            }
          }
        }

        if (s.birdY > HEIGHT - 30 || s.birdY < 0) {
          s.gameOver = true;
        }

        if (s.score > s.highScore) {
          s.highScore = s.score;
          saveHighScore(s.highScore);
        }
      }

      for (const pipe of s.pipes) drawPipe(pipe);
      drawBird(80, s.birdY);
      drawUI(s);

      if (!s.gameStarted) drawStartScreen();
      if (s.gameOver) drawGameOver(s);

      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [saveHighScore]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 select-none">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="rounded-xl shadow-2xl cursor-pointer"
        onClick={jump}
        style={{ touchAction: "none" }}
        onTouchStart={(e) => { e.preventDefault(); jump(); }}
      />
      <p className="mt-4 text-gray-400 text-sm">
        Press <kbd className="bg-gray-700 text-white px-2 py-0.5 rounded">SPACE</kbd> or tap the canvas to flap
      </p>
    </div>
  );
}
