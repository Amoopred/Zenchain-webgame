// --- بقیه ایمپورت‌ها مثل قبل ---
import React, { useRef, useState, useContext, useEffect } from "react";
import { BalanceContext } from "../context/BalanceContext";
import redGhost from "../assets/red_ghost.png";
import pinkGhost from "../assets/pink_ghost.png";
import blueGhost from "../assets/blue_ghost.png";
import orangeGhost from "../assets/orange_ghost.png";
import dotImgSrc from "../assets/myDot.png";

export default function GamePacman({ account, connectWallet, startGameWithFee }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [status, setStatus] = useState("Ready to play!");
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const { addBalance } = useContext(BalanceContext);

  const [tileSize, setTileSize] = useState(20);
  const playerSpeed = 2;
  const ghostSpeed = 1.0;
  const mouthMax = 0.25;
  const mouthMin = 0;
  let mouthAngle = mouthMax;
  let mouthDir = -0.02;

  const ghostsSprites = [redGhost, pinkGhost, blueGhost, orangeGhost];
  const ghostColors = ["red", "pink", "cyan", "orange"];

  const mazes = [
    [
      "1111111111111111111111111111",
      "1000000000110000000000000001",
      "1011111110110111111111111101",
      "1011111110110111111111111101",
      "1011111110110111111111111101",
      "1000000000000000000000000001",
      "1011111011111011111110111101",
      "1000001000001000000000100001",
      "1111011011101011111011101111",
      "1000010000000000001000001001",
      "1011010111110111111011101011",
      "1010000000110000000000000011",
      "1111111011111011111110111111",
      "1000000000000000000000000001",
      "1011111110111111111111111101",
      "1000000000000000000000000001",
      "1111111111111111111111111111",
    ],
  ];

  const [maze, setMaze] = useState([]);
  const [dots, setDots] = useState([]);
  const [player, setPlayer] = useState({
    x: tileSize * 1.5,
    y: tileSize * 1.5,
    vx: 0,
    vy: 0,
    dir: 0,
  });
  const [ghosts, setGhosts] = useState([]);

  //useEffect(() => {
   // function updateTileSize() {
   //   if (!containerRef.current) return;
    //  const containerWidth = containerRef.current.offsetWidth;
    //  const cols = maze[0]?.length || 28;
   //   setTileSize(Math.floor(containerWidth / cols));
   // }
   // updateTileSize();
   // window.addEventListener("resize", updateTileSize);
   // return () => window.removeEventListener("resize", updateTileSize);//
 // }, [maze]);//
//
  const generateDots = (selectedMaze) => {
    const arr = [];
    for (let r = 0; r < selectedMaze.length; r++) {
      for (let c = 0; c < selectedMaze[r].length; c++) {
        if (selectedMaze[r][c] === "0") arr.push({ x: c, y: r });
      }
    }
    return arr;
  };

  const handleStartGame = async () => {
    setStatus("Processing payment...");
    const mazeChoice = mazes[Math.floor(Math.random() * mazes.length)];
    setMaze(mazeChoice);
    setDots(generateDots(mazeChoice));
    setScore(0);
    setPlayer({
      x: tileSize * 1.5,
      y: tileSize * 1.5,
      vx: 0,
      vy: 0,
      dir: 0,
    });

    const gArr = ghostsSprites.map((src, i) => {
      const img = new Image();
      img.src = src;
      img.onerror = () => {
        img.broken = true;
      };
      return {
        x: tileSize * (14 + i),
        y: tileSize * 8,
        vx: 0,
        vy: 0,
        img,
        color: ghostColors[i],
      };
    });
    setGhosts(gArr);

    await startGameWithFee(account, "Pac-Man", setStatus, setIsPlaying);
  };

  const canMove = (x, y) => {
    const col = Math.floor(x / tileSize);
    const row = Math.floor(y / tileSize);
    return maze[row] && maze[row][col] === "0";
  };

  const bfsNextStep = (ghost, player) => {
    const start = {
      row: Math.floor(ghost.y / tileSize),
      col: Math.floor(ghost.x / tileSize),
    };
    const goal = {
      row: Math.floor(player.y / tileSize),
      col: Math.floor(player.x / tileSize),
    };
    const visited = new Set();
    const queue = [{ ...start, path: [] }];
    const dirs = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];

    while (queue.length > 0) {
      const current = queue.shift();
      const key = `${current.row},${current.col}`;
      if (visited.has(key)) continue;
      visited.add(key);

      if (current.row === goal.row && current.col === goal.col) {
        return current.path[0] || null;
      }

      for (let d of dirs) {
        const nr = current.row + d.dr;
        const nc = current.col + d.dc;
        if (maze[nr]?.[nc] === "0") {
          queue.push({
            row: nr,
            col: nc,
            path: [...current.path, { dr: d.dr, dc: d.dc }],
          });
        }
      }
    }
    return null;
  };

  useEffect(() => {
    const keys = {};
    const handleKeyDown = (e) => {
      keys[e.key] = true;
    };
    const handleKeyUp = (e) => {
      keys[e.key] = false;
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const dotImg = new Image();
    dotImg.src = dotImgSrc;

    const updateDir = () => {
      let vx = player.vx,
        vy = player.vy,
        dir = player.dir;
      if (keys["ArrowUp"]) {
        vx = 0;
        vy = -playerSpeed;
        dir = 270;
      }
      if (keys["ArrowDown"]) {
        vx = 0;
        vy = playerSpeed;
        dir = 90;
      }
      if (keys["ArrowLeft"]) {
        vx = -playerSpeed;
        vy = 0;
        dir = 180;
      }
      if (keys["ArrowRight"]) {
        vx = playerSpeed;
        vy = 0;
        dir = 0;
      }
      if (canMove(player.x + vx, player.y + vy)) {
        setPlayer((p) => ({ ...p, vx, vy, dir }));
      }
    };

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animId;
    const loop = () => {
      if (!isPlaying) return;
      updateDir();

      const nx = player.x + player.vx;
      const ny = player.y + player.vy;
      if (canMove(nx, ny)) {
        player.x = nx;
        player.y = ny;
      }

      mouthAngle += mouthDir;
      if (mouthAngle > mouthMax || mouthAngle < mouthMin) mouthDir *= -1;

      let newDots = [];
      dots.forEach((dot) => {
        const dx = player.x - (dot.x * tileSize + tileSize / 2);
        const dy = player.y - (dot.y * tileSize + tileSize / 2);
        if (Math.hypot(dx, dy) < tileSize / 2) {
          setScore((s) => s + 10);
        } else {
          newDots.push(dot);
        }
      });
      setDots(newDots);

      ghosts.forEach((g) => {
        const step = bfsNextStep(g, player);
        if (step) {
          g.x += step.dc * ghostSpeed;
          g.y += step.dr * ghostSpeed;
        }
      });

      for (let g of ghosts) {
        if (Math.hypot(player.x - g.x, player.y - g.y) < tileSize / 2) {
          setStatus("Game Over! You were caught 👻");
          setIsPlaying(false);
          return;
        }
      }

      if (newDots.length === 0) {
        addBalance(0.2);
        setIsPlaying(false);
        setStatus(`You win! 🎉 +0.2 pts`);
        return;
      }

      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < maze.length; r++) {
        for (let c = 0; c < maze[r].length; c++) {
          if (maze[r][c] === "1") {
            ctx.fillStyle = "blue";
            ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
          }
        }
      }
      newDots.forEach((dot) => {
        ctx.drawImage(
          dotImg,
          dot.x * tileSize + tileSize / 4,
          dot.y * tileSize + tileSize / 4,
          tileSize / 2,
          tileSize / 2
        );
      });
      ctx.fillStyle = "yellow";
      ctx.beginPath();
      ctx.arc(
        player.x,
        player.y,
        tileSize / 2 - 2,
        mouthAngle + (player.dir * Math.PI) / 180,
        2 * Math.PI - mouthAngle + (player.dir * Math.PI) / 180
      );
      ctx.lineTo(player.x, player.y);
      ctx.fill();

      ghosts.forEach((g) => {
        if (g.img && !g.img.broken) {
          ctx.drawImage(
            g.img,
            g.x - tileSize / 2,
            g.y - tileSize / 2,
            tileSize,
            tileSize
          );
        } else {
          ctx.fillStyle = g.color;
          ctx.beginPath();
          ctx.arc(g.x, g.y, tileSize / 2 - 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isPlaying, maze, dots, ghosts, player, addBalance, tileSize]);

  return (
    <div className="container" ref={containerRef}>
      <h2>🎮 Pac-Man (Bet)</h2>
      {account ? (
        <div className="wallet-address">
          {account.substring(0, 6)}...{account.substring(account.length - 4)}
        </div>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}
      {!isPlaying && (
        <button onClick={handleStartGame} className="neon-btn">
          Start Game (Fee Required)
        </button>
      )}
      <p>{status}</p>
      <canvas
        ref={canvasRef}
        width={maze[0] ? maze[0].length * tileSize : 560}
        height={maze.length * tileSize || 620}
        style={{
          border: "1px solid #",
          marginTop: "20px",
          background: "#000",
        }}
      ></canvas>
      <p style={{ color: "#a6ff00", fontWeight: "bold" }}>
        Score: {score} pts
      </p>
    </div>
  );
}
