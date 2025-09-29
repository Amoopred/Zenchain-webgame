import React, { useState, useEffect, useContext } from "react";
import { BalanceContext } from "../context/BalanceContext";

export default function GameClicker({ account, connectWallet, startGameWithFee }) {
    const [clicks, setClicks] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [status, setStatus] = useState("Ready to play!");
    const [isPlaying, setIsPlaying] = useState(false);

    const { addBalance } = useContext(BalanceContext);
    const virtualReward = 0.2; // امتیاز مجازی

    const startClickerGame = async () => {
        setStatus("Processing payment...");
        await startGameWithFee(account, "Clicker", setStatus, setIsPlaying);
    };

    const handleClick = () => {
        if (timeLeft > 0) {
            setClicks(prev => prev + 1);
        }
    };

    useEffect(() => {
        if (isPlaying) {
            // بعد از تایمر ۳ ثانیه‌ای، هزاربه‌ی بازی ۱۰ ثانیه‌ای شروع می‌کنیم
            setTimeout(() => {
                setClicks(0);
                setTimeLeft(10);
                setStatus("Click as fast as you can!");
            }, 0);
        }
    }, [isPlaying]);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
            return () => clearInterval(timer);
        } else if (timeLeft === 0 && clicks > 0 && isPlaying) {
            if (clicks >= 50) {
                addBalance(virtualReward);
                setStatus(`You win! ${clicks} clicks 🎉 +${virtualReward} pts`);
            } else {
                setStatus(`You lose! Only ${clicks} clicks`);
            }
            setIsPlaying(false);
        }
    }, [timeLeft, clicks, isPlaying, addBalance]);

    return (
        <div className="clicker-container">
            <h1>Zen Clicker Challenge</h1>
            <p>{status}</p>
            {timeLeft > 0 && <p>Time left: {timeLeft}s</p>}
            <p>Clicks: {clicks}</p>

            {!isPlaying && (
                <button onClick={account ? startClickerGame : connectWallet} className="neon-btn">
                    {account ? "Start Challenge" : "Connect Wallet"}
                </button>
            )}
            {isPlaying && (
                <button onClick={handleClick} className="neon-btn">
                    Click!
                </button>
            )}
        </div>
    );
}
