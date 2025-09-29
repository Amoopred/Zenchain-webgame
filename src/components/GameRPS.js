import React, { useState, useContext } from 'react';
import { BalanceContext } from '../context/BalanceContext';

export default function GameRPS({ account, connectWallet, startGameWithFee }) {
  const [status, setStatus] = useState('Ready to play!');
  const [prizePts, setPrizePts] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const { addBalance } = useContext(BalanceContext);
  const virtualReward = 0.2; // امتیاز مجازی

  const handleChoice = (playerChoice) => {
    // انتخاب تصادفی Bot برای دمو
    const choices = ['Rock', 'Paper', 'Scissors'];
    const botChoice = choices[Math.floor(Math.random() * 3)];

    let result = '';
    if (playerChoice === botChoice) {
      result = 'Draw';
      setPrizePts(0);
    } else if (
      (playerChoice === 'Rock' && botChoice === 'Scissors') ||
      (playerChoice === 'Scissors' && botChoice === 'Paper') ||
      (playerChoice === 'Paper' && botChoice === 'Rock')
    ) {
      result = 'You win!';
      addBalance(virtualReward);
      setPrizePts(virtualReward);
    } else {
      result = 'You lose!';
      setPrizePts(0);
    }

    setStatus(`${result} (Bot chose: ${botChoice})`);
    setIsPlaying(false);
  };

  const startMatch = async () => {
    setPrizePts(0);
    setStatus('Processing payment...');
    await startGameWithFee(account, "RPS", setStatus, setIsPlaying);
  };

  return (
    <div className="container">
      <h2>✊✋✌ Rock-Paper-Scissors (Bet)</h2>
      {account ? (
        <div className="wallet-address">
          {account.substring(0, 6)}...{account.substring(account.length - 4)}
        </div>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}

      {!isPlaying && account && (
        <button onClick={startMatch} className="neon-btn" style={{ marginTop: '20px' }}>
          Start Match (Fee Required)
        </button>
      )}

      {isPlaying && (
        <div style={{ marginTop: '20px' }}>
          <button onClick={() => handleChoice('Rock')}>Rock</button>
          <button onClick={() => handleChoice('Paper')}>Paper</button>
          <button onClick={() => handleChoice('Scissors')}>Scissors</button>
        </div>
      )}

      <p>{status}</p>
      {prizePts > 0 && (
        <p style={{ color: '#a6ff00', fontWeight: 'bold' }}>
          Virtual Reward: +{prizePts} pts
        </p>
      )}
    </div>
  );
}
