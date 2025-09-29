import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ethers } from 'ethers';
import GamePacman from './components/GamePacman';
import GameRPS from './components/GameRPS';
import GameSnake from './components/GameSnake';
import GameClicker from './components/GameClicker';

// لوگوهای نئونی جدید
import pacmanNeon from './assets/pacman_neon.png';
import rpsNeon from './assets/rps_neon.png';
import snakeNeon from './assets/snake_neon.png';
import clickerNeon from './assets/clicker_neon.png';

import './App.css';
import abi from './abi.json';

// Context
import { BalanceProvider, BalanceContext } from './context/BalanceContext';

// آدرس قرارداد
const contractAddress = "0x1BE61063c4e690d0FCCCdd091eC6f40ab62e3CDD";

// تابع عمومی شروع بازی با فی
export async function startGameWithFee(account, gameName, setStatus, setIsPlaying) {
  if (!account) {
    alert("Please connect your wallet first");
    return;
  }
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, abi, signer);

    const tx = await contract.startGame(gameName, {
      value: ethers.utils.parseEther("1.0"),
    });
    await tx.wait();

    let countdown = 3;
    setStatus(`Game starts in ${countdown} seconds...`);
    const timer = setInterval(() => {
      countdown--;
      if (countdown > 0) {
        setStatus(`Game starts in ${countdown} seconds...`);
      } else {
        clearInterval(timer);
        setIsPlaying(true);
        setStatus("Game started!");
      }
    }, 1000);

  } catch (err) {
    console.error(err);
    alert("Payment failed");
  }
}

function Header({ account, connectWallet }) {
  const { virtualBalance } = useContext(BalanceContext);
  return (
    <header>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h1>Zen Games</h1>
      </div>
      <nav>
        <Link to="/pacman"><button>🎮 Pac-Man (Bet)</button></Link>
        <Link to="/rps"><button>✊✋✌ RPS (Bet)</button></Link>
        <Link to="/snake"><button>🐍 Snake (Bet)</button></Link>
        <Link to="/clicker"><button>🖱 Clicker (Bet)</button></Link>
        {account ? (
          <div className="wallet-address">
            {account.substring(0, 6)}...{account.substring(account.length - 4)}
          </div>
        ) : (
          <button onClick={connectWallet}>Connect Wallet</button>
        )}
        <div className="virtual-balance">🏆 Balance: {virtualBalance.toFixed(2)} pts</div>
      </nav>
    </header>
  );
}

function App() {
  const [account, setAccount] = useState(null);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask not installed');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const network = await provider.getNetwork();
      if (network.chainId !== 8408) {
        alert('Please switch MetaMask to ZenChain Testnet');
      }
    } catch (err) {
      alert(`Wallet connection error: ${err.message}`);
    }
  };

  return (
    <BalanceProvider>
      <Router>
        <Header account={account} connectWallet={connectWallet} />
        <main>
          <Routes>
            <Route
              path="/pacman"
              element={<GamePacman account={account} connectWallet={connectWallet} startGameWithFee={startGameWithFee} />}
            />
            <Route
              path="/rps"
              element={<GameRPS account={account} connectWallet={connectWallet} startGameWithFee={startGameWithFee} />}
            />
            <Route
              path="/snake"
              element={<GameSnake account={account} connectWallet={connectWallet} startGameWithFee={startGameWithFee} />}
            />
            <Route
              path="/clicker"
              element={<GameClicker account={account} connectWallet={connectWallet} startGameWithFee={startGameWithFee} />}
            />
            <Route
              path="/"
              element={
                <div className="welcome-gallery">
                  <h2>Welcome to <span className="neon-brand">Zen Games</span></h2>
                  <p>Experience the thrill of blockchain gaming on ZenChain Testnet</p>
                  <div className="gallery-grid">
                    <div className="gallery-card">
                      <img src={pacmanNeon} alt="Pac-Man" />
                      <h3>🎮 Pac-Man (Bet)</h3>
                      <p>Play the classic Pac-Man with a betting twist.</p>
                      <Link to="/pacman"><button>Start Game</button></Link>
                    </div>
                    <div className="gallery-card">
                      <img src={rpsNeon} alt="RPS" />
                      <h3>✊✋✌ Rock-Paper-Scissors (Bet)</h3>
                      <p>Challenge friends in RPS and win virtual points.</p>
                      <Link to="/rps"><button>Start Game</button></Link>
                    </div>
                    <div className="gallery-card">
                      <img src={snakeNeon} alt="Snake" />
                      <h3>🐍 Snake Game (Bet)</h3>
                      <p>Eat food, grow longer, and earn virtual points.</p>
                      <Link to="/snake"><button>Start Game</button></Link>
                    </div>
                    <div className="gallery-card">
                      <img src={clickerNeon} alt="Clicker" />
                      <h3>🖱 Zen Clicker Challenge (Bet)</h3>
                      <p>Click fast in 10 seconds and collect virtual points.</p>
                      <Link to="/clicker"><button>Start Game</button></Link>
                    </div>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>
      </Router>
    </BalanceProvider>
  );
}

export default App;
