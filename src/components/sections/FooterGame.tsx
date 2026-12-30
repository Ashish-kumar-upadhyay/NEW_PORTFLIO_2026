"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

type ObstacleType = "bug" | "cactus";

type Obstacle = {
  type: ObstacleType;
  x: number;
  width: number;
  height: number;
};

type Coin = {
  x: number;
  height: number;
  radius: number;
  phase: number;
};

type Cloud = {
  x: number;
  y: number;
  scale: number;
};

type Star = {
  x: number;
  y: number;
  radius: number;
  phase: number;
};

type GameState = {
  width: number;
  height: number;
  elapsed: number;
  distance: number;
  score: number;
  speed: number;
  nextObstacleAt: number;
  obstacles: Obstacle[];
  coins: Coin[];
  coinsCollected: number;
  nextCoinAt: number;
  clouds: Cloud[];
  stars: Star[];
  catHeight: number;
  catVelocity: number;
  groundOffset: number;
  farOffset: number;
  cityOffset: number;
};

const BEST_SCORE_KEY = "ashish-cat-run-best-score";
const CAT_WIDTH = 112;
const CAT_HEIGHT = 88;

function createGameState(): GameState {
  return {
    width: 0,
    height: 0,
    elapsed: 0,
    distance: 0,
    score: 0,
    speed: 320,
    nextObstacleAt: 1250,
    obstacles: [],
    coins: [],
    coinsCollected: 0,
    nextCoinAt: 2400,
    clouds: [],
    stars: [],
    catHeight: 0,
    catVelocity: 0,
    groundOffset: 0,
    farOffset: 0,
    cityOffset: 0,
  };
}

function drawArch(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const radius = Math.min(width / 2, height * 0.38);
  context.beginPath();
  context.moveTo(x, y + height);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height);
  context.closePath();
  context.fill();
}

function drawCityLayer(
  context: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  offset: number,
  distant: boolean,
) {
  const tileWidth = distant ? 440 : 360;
  const baseY = groundY - 23;
  const shift = -(((offset % tileWidth) + tileWidth) % tileWidth);

  context.fillStyle = distant ? "#17181a" : "#242528";

  for (let x = shift - tileWidth; x < width + tileWidth; x += tileWidth) {
    if (distant) {
      context.fillRect(x + 8, baseY - 54, 64, 54);
      context.fillRect(x + 18, baseY - 72, 44, 18);
      context.fillRect(x + 276, baseY - 70, 62, 70);
      context.fillRect(x + 288, baseY - 89, 38, 19);

      const palaceX = x + 91;
      const palaceY = baseY - 91;
      context.fillRect(palaceX, palaceY, 157, 91);
      for (const domeX of [palaceX + 23, palaceX + 78, palaceX + 133]) {
        context.beginPath();
        context.ellipse(domeX, palaceY + 2, 17, 13, 0, Math.PI, Math.PI * 2);
        context.fill();
        context.fillRect(domeX - 2, palaceY - 14, 4, 4);
      }
    } else {
      const buildings = [
        { left: x + 4, top: 60, width: 66 },
        { left: x + 78, top: 88, width: 72 },
        { left: x + 164, top: 72, width: 91 },
        { left: x + 267, top: 51, width: 67 },
      ];

      for (const building of buildings) {
        const y = baseY - building.top;
        context.fillRect(building.left, y, building.width, building.top);
        context.fillRect(building.left + 8, y - 8, building.width - 16, 8);

        context.fillStyle = "#36373a";
        const columns = Math.max(2, Math.floor(building.width / 22));
        for (let row = 0; row < 3; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            drawArch(
              context,
              building.left + 9 + column * 20,
              y + 13 + row * 22,
              9,
              15,
            );
          }
        }
        context.fillStyle = "#242528";
      }

      const palaceX = x + 170;
      const palaceY = baseY - 72;
      context.beginPath();
      context.ellipse(palaceX + 40, palaceY + 2, 22, 17, 0, Math.PI, Math.PI * 2);
      context.fill();
      context.fillRect(palaceX + 18, palaceY + 2, 44, 72);
    }
  }
}

function drawBug(
  context: CanvasRenderingContext2D,
  x: number,
  groundY: number,
) {
  const y = groundY - 19;
  context.save();
  context.lineWidth = 2;
  context.lineCap = "round";
  context.strokeStyle = "#ee8c92";
  context.fillStyle = "#cf5964";
  context.beginPath();
  context.ellipse(x + 15, y + 9, 11, 7, -0.1, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(x + 27, y + 8, 5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fff";
  context.beginPath();
  context.arc(x + 29, y + 6, 1.2, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#cf5964";
  for (let leg = 0; leg < 3; leg += 1) {
    const legX = x + 8 + leg * 7;
    context.beginPath();
    context.moveTo(legX, y + 13);
    context.lineTo(legX - 3, y + 18);
    context.moveTo(legX + 3, y + 13);
    context.lineTo(legX + 6, y + 18);
    context.stroke();
  }
  context.restore();
}

function drawCactus(
  context: CanvasRenderingContext2D,
  obstacle: Obstacle,
  groundY: number,
) {
  const x = obstacle.x;
  const top = groundY - obstacle.height;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#70b78b";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(x + 15, groundY - 2);
  context.lineTo(x + 15, top + 5);
  context.moveTo(x + 15, top + 21);
  context.lineTo(x + 6, top + 21);
  context.lineTo(x + 6, top + 12);
  context.moveTo(x + 15, top + 31);
  context.lineTo(x + 25, top + 31);
  context.lineTo(x + 25, top + 23);
  context.stroke();
  context.strokeStyle = "#c3e6d0";
  context.lineWidth = 1.2;
  context.beginPath();
  context.moveTo(x + 15, top + 8);
  context.lineTo(x + 15, top + 15);
  context.moveTo(x + 6, top + 14);
  context.lineTo(x + 6, top + 19);
  context.moveTo(x + 25, top + 25);
  context.lineTo(x + 25, top + 29);
  context.stroke();
  context.restore();
}

function drawCoin(
  context: CanvasRenderingContext2D,
  coin: Coin,
  groundY: number,
  time: number,
) {
  const y = groundY - coin.height;
  const rotation = 0.28 + Math.abs(Math.sin(time * 0.006 + coin.phase)) * 0.72;
  const glow = context.createRadialGradient(coin.x, y, 2, coin.x, y, coin.radius * 2.4);
  glow.addColorStop(0, "rgba(255, 219, 120, 0.22)");
  glow.addColorStop(1, "rgba(255, 197, 71, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(coin.x, y, coin.radius * 2.4, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.translate(coin.x, y);
  context.scale(rotation, 1);
  const coinGradient = context.createLinearGradient(0, -coin.radius, 0, coin.radius);
  coinGradient.addColorStop(0, "#fff0b2");
  coinGradient.addColorStop(0.45, "#f4c65d");
  coinGradient.addColorStop(1, "#c98227");
  context.fillStyle = coinGradient;
  context.strokeStyle = "rgba(255, 245, 202, 0.85)";
  context.lineWidth = 1.2;
  context.beginPath();
  context.arc(0, 0, coin.radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.strokeStyle = "rgba(117, 72, 21, 0.75)";
  context.lineWidth = 1.3;
  context.beginPath();
  context.arc(0, 0, coin.radius * 0.55, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawScene(
  context: CanvasRenderingContext2D,
  game: GameState,
  time: number,
) {
  const { width, height } = game;
  if (!width || !height) return;

  const groundY = height - 34;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#111214");
  background.addColorStop(1, "#090a0b");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  for (const star of game.stars) {
    const twinkle = 0.35 + (Math.sin(time * 0.0015 + star.phase) + 1) * 0.22;
    context.globalAlpha = twinkle;
    context.fillStyle = "#e5e7eb";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  context.fillStyle = "#292a2c";
  context.beginPath();
  context.arc(width * 0.78, 69, 27, 0, Math.PI * 2);
  context.fill();

  for (const cloud of game.clouds) {
    context.fillStyle = "rgba(220, 222, 228, 0.075)";
    context.beginPath();
    context.ellipse(
      cloud.x,
      cloud.y,
      24 * cloud.scale,
      8 * cloud.scale,
      0,
      0,
      Math.PI * 2,
    );
    context.ellipse(
      cloud.x - 14 * cloud.scale,
      cloud.y + 1,
      12 * cloud.scale,
      7 * cloud.scale,
      0,
      0,
      Math.PI * 2,
    );
    context.ellipse(
      cloud.x + 12 * cloud.scale,
      cloud.y - 2,
      13 * cloud.scale,
      9 * cloud.scale,
      0,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  drawCityLayer(context, width, groundY, game.farOffset, true);
  drawCityLayer(context, width, groundY, game.cityOffset, false);

  context.fillStyle = "#111214";
  context.fillRect(0, groundY, width, height - groundY);
  context.fillStyle = "rgba(235, 237, 242, 0.58)";
  context.fillRect(0, groundY, width, 2);

  const stripeOffset = game.groundOffset % 40;
  context.fillStyle = "rgba(190, 193, 199, 0.54)";
  for (let x = -stripeOffset; x < width; x += 40) {
    context.fillRect(x, groundY + 13, 14, 2);
    context.fillStyle = "rgba(190, 193, 199, 0.22)";
    context.fillRect(x + 20, groundY + 24, 4, 1);
    context.fillStyle = "rgba(190, 193, 199, 0.54)";
  }

  for (const coin of game.coins) {
    drawCoin(context, coin, groundY, time);
  }

  for (const obstacle of game.obstacles) {
    if (obstacle.type === "bug") drawBug(context, obstacle.x, groundY);
    else drawCactus(context, obstacle, groundY);
  }
}

export default function FooterGame() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const coinsRef = useRef<HTMLSpanElement>(null);
  const bestScoreRef = useRef<HTMLSpanElement>(null);
  const gameRef = useRef<GameState>(createGameState());
  const bestScoreValueRef = useRef(0);
  const gameOverRef = useRef(false);
  const hasStartedRef = useRef(false);
  const activeRef = useRef(false);
  const inViewportRef = useRef(false);
  const documentVisibleRef = useRef(true);
  const syncActivityRef = useRef<(() => void) | null>(null);
  const jumpRef = useRef<(() => void) | null>(null);
  const startGameRef = useRef<(() => void) | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [finalCoins, setFinalCoins] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const context = canvas.getContext("2d");
    if (!context) {
      console.error("Canvas 2D context is unavailable; Ashish's Cat Run cannot start.");
      return;
    }

    const game = gameRef.current;
    let animationFrame = 0;
    let previousFrameTime = 0;
    let lastScorePaint = 0;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      game.width = rect.width;
      game.height = rect.height;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      game.stars = Array.from(
        { length: Math.max(16, Math.round(rect.width / 19)) },
        () => ({
          x: Math.random() * rect.width,
          y: 18 + Math.random() * Math.max(20, rect.height * 0.43),
          radius: 0.45 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2,
        }),
      );
      game.clouds = Array.from({ length: 4 }, (_, index) => ({
        x: (rect.width * (index + 0.35)) / 4,
        y: 54 + Math.random() * Math.max(20, rect.height * 0.28),
        scale: 0.65 + Math.random() * 0.5,
      }));
      if (catRef.current) {
        const catX = Math.min(88, rect.width * 0.16);
        catRef.current.style.transform = `translate3d(${catX}px, ${rect.height - 34 - CAT_HEIGHT}px, 0)`;
      }
      drawScene(context, game, performance.now());
    };

    const startGame = () => {
      game.elapsed = 0;
      game.distance = 0;
      game.score = 0;
      game.speed = 320;
      game.nextObstacleAt = 1250;
      game.obstacles = [];
      game.coins = [];
      game.coinsCollected = 0;
      game.nextCoinAt = 2400;
      game.catHeight = 0;
      game.catVelocity = 0;
      game.groundOffset = 0;
      game.farOffset = 0;
      game.cityOffset = 0;
      gameOverRef.current = false;
      hasStartedRef.current = true;
      catRef.current?.classList.remove("is-idle");
      catRef.current?.classList.add("is-running");
      if (scoreRef.current) scoreRef.current.textContent = "0";
      if (coinsRef.current) coinsRef.current.textContent = "0";
      setFinalScore(0);
      setFinalCoins(0);
      setIsGameOver(false);
      setHasStarted(true);
      syncActivityRef.current?.();
    };
    startGameRef.current = startGame;

    const jump = () => {
      if (!activeRef.current || gameOverRef.current || game.catHeight > 0) return;
      game.catVelocity = -700;
    };
    jumpRef.current = jump;

    const tick = (time: number) => {
      animationFrame = 0;
      if (!activeRef.current || gameOverRef.current) return;

      const delta = previousFrameTime
        ? Math.min((time - previousFrameTime) / 1000, 1 / 30)
        : 0;
      previousFrameTime = time;

      const groundY = game.height - 34;
      const catX = Math.min(88, game.width * 0.16);
      game.elapsed += delta * 1000;
      game.distance += game.speed * delta;
      const difficulty = Math.min(game.elapsed / 45000, 1);
      game.speed = 320 + difficulty * 260;
      game.groundOffset += game.speed * delta;
      game.farOffset += game.speed * delta * 0.1;
      game.cityOffset += game.speed * delta * 0.24;

      for (const cloud of game.clouds) {
        cloud.x -= game.speed * delta * 0.055;
        if (cloud.x < -60) cloud.x = game.width + 40;
      }

      game.catVelocity += 1750 * delta;
      game.catHeight -= game.catVelocity * delta;
      if (game.catHeight < 0) {
        game.catHeight = 0;
        game.catVelocity = 0;
      }

      if (game.elapsed >= game.nextObstacleAt) {
        const type: ObstacleType = Math.random() < 0.57 ? "bug" : "cactus";
        game.obstacles.push({
          type,
          x: game.width + 25,
          width: type === "bug" ? 34 : 31,
          height: type === "bug" ? 21 : 44,
        });
        game.nextObstacleAt =
          game.elapsed + 1320 - difficulty * 320 + Math.random() * (420 - difficulty * 120);
      }

      if (game.elapsed >= game.nextCoinAt) {
        const coinArc = [70, 91, 105, 91, 70];
        for (let index = 0; index < coinArc.length; index += 1) {
          game.coins.push({
            x: game.width + 36 + index * 32,
            height: coinArc[index],
            radius: 9,
            phase: index * 0.7,
          });
        }
        game.nextCoinAt = game.elapsed + 3600 + Math.random() * 1100;
      }

      for (const obstacle of game.obstacles) {
        obstacle.x -= game.speed * delta;
      }
      for (const coin of game.coins) {
        coin.x -= game.speed * delta;
      }
      game.obstacles = game.obstacles.filter(
        (obstacle) => obstacle.x + obstacle.width > -10,
      );

      const catBounds = {
        left: catX + 20,
        right: catX + 83,
        top: groundY - 68 - game.catHeight,
        bottom: groundY - 4 - game.catHeight,
      };
      const remainingCoins: Coin[] = [];
      for (const coin of game.coins) {
        const coinY = groundY - coin.height;
        const catCenterY = (catBounds.top + catBounds.bottom) / 2;
        const caught =
          coin.x + coin.radius > catBounds.left &&
          coin.x - coin.radius < catBounds.right &&
          Math.abs(coinY - catCenterY) < coin.radius + 16;
        if (caught) game.coinsCollected += 1;
        else if (coin.x + coin.radius > -5) remainingCoins.push(coin);
      }
      game.coins = remainingCoins;
      game.score = Math.floor(game.distance / 35) + game.coinsCollected * 25;

      const collision = game.obstacles.some((obstacle) => {
        const obstacleBounds = {
          left: obstacle.x + 5,
          right: obstacle.x + obstacle.width - 3,
          top: groundY - obstacle.height + 3,
          bottom: groundY - 2,
        };
        return (
          catBounds.left < obstacleBounds.right &&
          catBounds.right > obstacleBounds.left &&
          catBounds.top < obstacleBounds.bottom &&
          catBounds.bottom > obstacleBounds.top
        );
      });

      if (catRef.current) {
        catRef.current.style.transform = `translate3d(${catX}px, ${groundY - CAT_HEIGHT - game.catHeight}px, 0)`;
        catRef.current.classList.toggle("is-jumping", game.catHeight > 1);
      }

      drawScene(context, game, time);

      if (time - lastScorePaint > 100) {
        if (scoreRef.current) scoreRef.current.textContent = String(game.score);
        if (coinsRef.current) {
          coinsRef.current.textContent = String(game.coinsCollected);
        }
        lastScorePaint = time;
      }

      if (collision) {
        gameOverRef.current = true;
        activeRef.current = false;
        catRef.current?.classList.remove("is-running", "is-jumping");
        catRef.current?.classList.add("is-idle");
        setFinalScore(game.score);
        setFinalCoins(game.coinsCollected);
        setIsGameOver(true);

        if (game.score > bestScoreValueRef.current) {
          bestScoreValueRef.current = game.score;
          if (bestScoreRef.current) {
            bestScoreRef.current.textContent = String(game.score);
          }
          try {
            window.localStorage.setItem(BEST_SCORE_KEY, String(game.score));
          } catch (error) {
            console.warn("Unable to save the Cat Run best score.", error);
          }
        }
        return;
      }

      animationFrame = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (animationFrame || !activeRef.current || gameOverRef.current) return;
      previousFrameTime = 0;
      animationFrame = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      previousFrameTime = 0;
    };

    const syncActivity = () => {
      const shouldRun =
        inViewportRef.current &&
        documentVisibleRef.current &&
        hasStartedRef.current &&
        !gameOverRef.current;
      if (shouldRun === activeRef.current) return;
      activeRef.current = shouldRun;
      if (shouldRun) startLoop();
      else stopLoop();
    };
    syncActivityRef.current = syncActivity;

    const handleVisibilityChange = () => {
      documentVisibleRef.current = document.visibilityState === "visible";
      syncActivity();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewportRef.current = entry.isIntersecting;
        syncActivity();
      },
      { threshold: 0.08 },
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.code !== "ArrowUp") return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, button, a, [contenteditable='true']")
      ) {
        return;
      }
      if (
        !hasStartedRef.current &&
        inViewportRef.current &&
        documentVisibleRef.current
      ) {
        event.preventDefault();
        startGame();
        jump();
        return;
      }
      if (!activeRef.current || gameOverRef.current) return;
      event.preventDefault();
      jump();
    };

    try {
      const storedBest = window.localStorage.getItem(BEST_SCORE_KEY);
      const parsedBest = storedBest ? Number.parseInt(storedBest, 10) : 0;
      if (Number.isFinite(parsedBest) && parsedBest > 0) {
        bestScoreValueRef.current = parsedBest;
        if (bestScoreRef.current) bestScoreRef.current.textContent = String(parsedBest);
      }
    } catch (error) {
      console.warn("Unable to load the Cat Run best score.", error);
    }

    resizeCanvas();
    observer.observe(section);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", resizeCanvas);

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);

    return () => {
      activeRef.current = false;
      jumpRef.current = null;
      startGameRef.current = null;
      syncActivityRef.current = null;
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  const handleCanvasPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    if (!hasStartedRef.current && !gameOverRef.current) {
      startGameRef.current?.();
    }
    jumpRef.current?.();
  };

  const restartGame = () => {
    startGameRef.current?.();
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="footer-game-title"
      className="w-full px-4 sm:px-6 lg:px-10 py-10 md:py-12"
    >
      <div className="mx-auto max-w-[1450px]">
        <div className="relative isolate h-[250px] overflow-hidden rounded-[24px] border border-white/10 bg-[#0c0d0e] shadow-[0_24px_90px_rgba(0,0,0,0.38)] md:h-[300px]">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            onPointerDown={handleCanvasPointerDown}
            className="absolute inset-0 h-full w-full touch-none"
          />

          <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-6 sm:top-5">
            <h2
              id="footer-game-title"
              className="text-[13px] font-semibold tracking-wide text-white/90 sm:text-[15px]"
            >
              Ashish&apos;s Cat Run
            </h2>
            <p className="mt-1 text-[8px] font-mono tracking-[0.12em] text-white/45 sm:text-[9px]">
              <span className="hidden sm:inline">DODGE THE BUGS · COLLECT COINS · </span>
              SPACE / ↑ / TAP
            </p>
          </div>

          <div className="pointer-events-none absolute right-3 top-3 z-10 flex flex-wrap justify-end gap-1.5 sm:right-6 sm:top-5 sm:gap-2">
            <div className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] text-white/85 backdrop-blur-md sm:px-3 sm:text-[11px]">
              Score <span ref={scoreRef} className="ml-1 font-semibold">0</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-amber-200/20 bg-amber-100/[0.08] px-2.5 py-1 text-[10px] text-amber-50/90 backdrop-blur-md sm:px-3 sm:text-[11px]">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full border border-amber-100 bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 shadow-[0_0_10px_rgba(251,191,36,0.45)]"
              />
              <span>Coins</span>
              <span ref={coinsRef} className="font-semibold">0</span>
            </div>
            <div className="rounded-full border border-white/35 bg-black/25 px-2.5 py-1 text-[10px] text-white/90 backdrop-blur-md sm:px-3 sm:text-[11px]">
              Best <span ref={bestScoreRef} className="ml-1 font-semibold">0</span>
            </div>
          </div>

          <div
            ref={catRef}
            aria-hidden="true"
            className="cat-runner-sprite is-idle"
            style={{ width: CAT_WIDTH, height: CAT_HEIGHT }}
          >
            <svg viewBox="0 0 128 96" className="h-full w-full overflow-visible">
              <g className="cat-runner__idle">
                <path
                  className="cat-idle__tail"
                  d="M43 73C31 83 16 81 12 72C8 63 18 57 27 61C34 64 37 70 34 75C31 79 25 77 25 73"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M38 83C36 72 38 57 45 49C51 42 62 40 72 44C83 48 88 62 89 82L88 89L39 89Z"
                  fill="#111214"
                  stroke="#f4f4f5"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M49 51C54 59 56 67 55 80M73 48C69 58 69 69 72 82M42 68C49 71 52 73 55 77"
                  fill="none"
                  stroke="#aeb0b4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                <path
                  d="M37 84C36 77 37 73 43 72C49 71 54 76 55 85L54 90L39 90ZM69 84C70 76 75 72 81 73C87 75 89 80 88 90L70 90Z"
                  fill="#17181a"
                  stroke="#f4f4f5"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M42 85L50 85M74 85L83 85"
                  fill="none"
                  stroke="#d7d8db"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M43 44L42 21L59 32C66 28 75 28 82 32L99 20L97 46C101 56 94 64 84 66L58 65C47 63 40 55 43 44Z"
                  fill="#111214"
                  stroke="#f4f4f5"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M46 27L47 41L58 33M95 27L93 41L82 33"
                  fill="#242528"
                  stroke="#d8d9dc"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M60 34L64 40M79 34L75 40"
                  fill="none"
                  stroke="#aeb0b4"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <g className="cat-idle__eyes">
                  <ellipse cx="61" cy="48" rx="6.2" ry="7.2" fill="#f4f4f5" />
                  <ellipse cx="80" cy="48" rx="6.2" ry="7.2" fill="#f4f4f5" />
                  <ellipse cx="62" cy="49" rx="2.8" ry="4.4" fill="#111214" />
                  <ellipse cx="79" cy="49" rx="2.8" ry="4.4" fill="#111214" />
                  <circle cx="63" cy="47" r="1.4" fill="white" />
                  <circle cx="80" cy="47" r="1.4" fill="white" />
                </g>
                <path
                  d="M54 47C57 44 61 43 65 44M76 44C80 43 84 44 87 47"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M68 56L71 58L74 56M71 58C68 62 63 62 60 59M71 58C74 62 79 62 82 59M57 56L45 53M57 59L44 60M85 56L97 53M85 59L98 60"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              <g className="cat-runner__run">
                <path
                  className="cat-runner__tail"
                  d="M27 65C14 75 5 69 10 60C14 53 24 51 24 43C24 37 20 33 16 31C15 38 10 39 8 35C14 30 13 23 16 17C21 23 28 25 30 33C33 42 26 50 21 57C17 63 23 67 30 62"
                  fill="#111214"
                  stroke="#f4f4f5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="cat-runner__body"
                  d="M19 65C22 51 34 44 47 46C57 46 66 52 74 59L87 59L91 68L77 73L56 69C42 77 27 74 19 65Z"
                  fill="#111214"
                  stroke="#f4f4f5"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M34 52C41 49 48 50 53 54M42 54L47 62M53 51L58 59M65 56L69 63"
                  fill="none"
                  stroke="#aeb0b4"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <path
                  d="M71 54L72 31L77 14L89 24C98 19 107 21 114 28L121 16L118 39C124 47 119 59 110 62L89 61L74 59Z"
                  fill="#111214"
                  stroke="#f4f4f5"
                  strokeWidth="2.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M79 19L80 34L89 24M107 25L116 19L113 35"
                  fill="#242528"
                  stroke="#dedfe2"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M85 25L89 31M105 25L101 31"
                  fill="none"
                  stroke="#aeb0b4"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <ellipse cx="91" cy="41" rx="4.4" ry="5.3" fill="#f4f4f5" />
                <ellipse cx="108" cy="41" rx="4.4" ry="5.3" fill="#f4f4f5" />
                <ellipse cx="92" cy="42" rx="2" ry="3.2" fill="#111214" />
                <ellipse cx="107" cy="42" rx="2" ry="3.2" fill="#111214" />
                <circle cx="93" cy="40" r="1.2" fill="white" />
                <circle cx="108" cy="40" r="1.2" fill="white" />
                <path
                  d="M95 49L98 51L101 49M98 51C95 55 91 55 88 53M101 51C104 55 108 55 111 53M88 49L78 47M88 52L78 53M111 49L122 47M111 52L122 54"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <g
                  className="cat-runner__leg cat-runner__leg--back"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M35 69L29 81L21 83" />
                  <path d="M18 83L24 83" strokeWidth="2" />
                </g>
                <g
                  className="cat-runner__leg cat-runner__leg--front"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M65 69L71 80L80 82" />
                  <path d="M77 82L83 82" strokeWidth="2" />
                </g>
              </g>
            </svg>
          </div>

          {!hasStarted && !isGameOver && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/10 px-4 text-center">
              <div className="flex flex-col items-center">
                <p className="mb-3 text-[9px] font-mono tracking-[0.2em] text-white/55 sm:text-[10px]">
                  READY WHEN YOU ARE
                </p>
                <button
                  type="button"
                  onClick={() => startGameRef.current?.()}
                  className="pointer-events-auto rounded-full border border-white/20 bg-white px-6 py-2.5 text-xs font-semibold text-black shadow-[0_8px_30px_rgba(255,255,255,0.12)] transition hover:scale-[1.03] hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <span aria-hidden="true" className="mr-1.5">▶</span>
                  Play
                </button>
                <p className="mt-2 text-[9px] text-white/45">
                  Jump through the coin trail for bonus points
                </p>
              </div>
            </div>
          )}

          {isGameOver && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/65 px-4 text-center backdrop-blur-[3px]">
              <div
                className="min-w-[220px] rounded-2xl border border-white/15 bg-[#151618]/90 px-7 py-5 shadow-2xl"
                aria-live="polite"
              >
                <p className="text-[9px] font-mono tracking-[0.2em] text-white/45">
                  RUN COMPLETE
                </p>
                <h3 className="mt-1 text-xl font-semibold text-white">
                  Game Over
                </h3>
                <p className="mt-2 text-sm text-white/65">
                  Score <span className="font-semibold text-white">{finalScore}</span>
                  <span className="mx-2 text-white/20">·</span>
                  <span className="text-amber-100">{finalCoins} coins</span>
                </p>
                <button
                  type="button"
                  onClick={restartGame}
                  className="mt-4 rounded-full border border-white/20 bg-white px-5 py-2 text-xs font-semibold text-black transition hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
        <p className="sr-only">
          Endless runner game. Press Spacebar or Up Arrow, or tap the game area,
          to jump over bugs and cactus plants.
        </p>
      </div>
    </section>
  );
}
