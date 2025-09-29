import React, { useRef, useEffect, useState, useContext } from 'react';
import { BalanceContext } from '../context/BalanceContext';

export default function GameSnake({ account, connectWallet, startGameWithFee }) {
  const canvasRef = useRef(null);
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [dir, setDir] = useState({ x: 1, y: 0 });
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState('Ready to play!');

  const { addBalance } = useContext(BalanceContext);
  const virtualReward = 0.2; // امتیاز مجازی

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 5, y: 5 });
    setDir({ x: 1, y: 0 });
    setScore(0);
  };

  const handleStartGame = async () => {
    setStatus('Processing payment...');
    await startGameWithFee(account, "Snake", setStatus, (val) => {
      setIsPlaying(val);
      if (val) {
        resetGame();
        setStatus('Game started! Reach 50 points to win.');
      }
    });
  };

  const handleKey = (e) => {
    switch (e.key) {
      case 'ArrowUp': setDir({ x: 0, y: -1 }); break;
      case 'ArrowDown': setDir({ x: 0, y: 1 }); break;
      case 'ArrowLeft': setDir({ x: -1, y: 0 }); break;
      case 'ArrowRight': setDir({ x: 1, y: 0 }); break;
      default: break;
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const newSnake = [...snake];
      const head = {
        x: (newSnake[0].x + dir.x + 20) % 20,
        y: (newSnake[0].y + dir.y + 20) % 20
      };

      if (head.x === food.x && head.y === food.y) {
        newSnake.unshift(head);
        setFood({
          x: Math.floor(Math.random() * 20),
          y: Math.floor(Math.random() * 20)
        });
        const newScore = score + 10;
        setScore(newScore);

        if (newScore >= 50) {
          addBalance(virtualReward);
          setStatus(`🎉 You win! +${virtualReward} pts`);
          setIsPlaying(false);
        }
      } else {
        newSnake.pop();
        newSnake.unshift(head);
      }

      setSnake(newSnake);
      drawGame(newSnake, food);
    }, 200);

    return () => clearInterval(interval);
  }, [snake, food, dir, isPlaying, score, addBalance]);

  const drawGame = (snakeData, foodData) => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = '#0ff';
    snakeData.forEach(s => {
      ctx.fillRect(s.x * 20, s.y * 20, 20, 20);
    });

    ctx.fillStyle = '#a6ff00';
    ctx.fillRect(foodData.x * 20, foodData.y * 20, 20, 20);
  };

  return (
    <div className="container">
      <h2>🐍 Snake Game (Bet)</h2>
      {account ? (
        <div className="wallet-address">
          {account.substring(0, 6)}...{account.substring(account.length - 4)}
        </div>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}

      {!isPlaying && (
        <button onClick={handleStartGame} className="neon-btn" style={{ marginTop: '20px' }}>
          Start Game (Fee Required)
        </button>
      )}

      <p>{status}</p>
      <canvas ref={canvasRef} width={400} height={400} style={{ border: '1px solid #0f0', marginTop: '10px' }}></canvas>
      <p style={{ color: '#a6ff00', fontWeight: 'bold' }}>Score: {score} pts</p>
    </div>
  );
}
