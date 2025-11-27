import React, { useState } from 'react';
import { GameState } from './types';
import { MOVIES } from './constants';
import { GameUI } from './components/GameUI';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [score, setScore] = useState(0);

  // Randomize order on start
  const startGame = () => {
    // Ideally shuffle here, for now just sequential for demo consistency
    setCurrentRoundIndex(0);
    setScore(0);
    setGameState(GameState.PLAYING);
  };

  const handleRoundOver = (won: boolean) => {
    if (won) setScore(s => s + 100);
  };

  const nextLevel = () => {
    if (currentRoundIndex < MOVIES.length - 1) {
      setCurrentRoundIndex(prev => prev + 1);
      setGameState(GameState.PLAYING); // Force re-render if needed or reset state in GameUI
    } else {
      // Victory screen
      setGameState(GameState.WON);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-100 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20 transform rotate-3">
              <i className="fas fa-video text-white text-xs"></i>
            </div>
            <h1 className="text-xl font-bold retro-font tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              Movie<span className="text-indigo-400">Mind</span>
            </h1>
          </div>
          
          {gameState === GameState.PLAYING && (
             <div className="flex items-center gap-4 text-sm font-mono">
                <div className="px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
                    <span className="text-slate-400 mr-2">SCENE</span>
                    <span className="text-white font-bold">{currentRoundIndex + 1}/{MOVIES.length}</span>
                </div>
                <div className="px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
                    <span className="text-slate-400 mr-2">SCORE</span>
                    <span className="text-green-400 font-bold">{score}</span>
                </div>
             </div>
          )}
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {gameState === GameState.MENU && (
          <div className="text-center max-w-lg w-full animate-fade-in-up">
            <div className="mb-8 relative inline-block">
                <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 rounded-full"></div>
                <div className="relative z-10 text-9xl text-slate-200 drop-shadow-2xl transform hover:scale-105 transition-transform duration-500">
                     <i className="fas fa-film"></i>
                </div>
            </div>
            <h2 className="text-5xl font-bold mb-6 tracking-tight leading-none font-mono">
              GUESS THE <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                BLOCKBUSTER
              </span>
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed font-light">
              Analyze plot synopses. Identify the film. 
              <br/>From classics to modern masterpieces.
            </p>
            
            <button 
              onClick={startGame}
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-indigo-600 font-lg rounded-full hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/40 focus:outline-none ring-offset-2 focus:ring-2 ring-indigo-500"
            >
              <span>Roll Camera</span>
              <i className="fas fa-play ml-2 text-sm group-hover:translate-x-1 transition-transform"></i>
            </button>
            
            <div className="mt-12 flex justify-center gap-8 text-center text-xs text-slate-600 uppercase tracking-widest font-semibold">
                <div><i className="fas fa-brain mb-2 text-xl block text-slate-500"></i>AI Host</div>
                <div className="w-px bg-slate-800"></div>
                <div><i className="fas fa-ticket-alt mb-2 text-xl block text-slate-500"></i>Cinema Trivia</div>
                <div className="w-px bg-slate-800"></div>
                <div><i className="fas fa-award mb-2 text-xl block text-slate-500"></i>Rank Up</div>
            </div>
          </div>
        )}

        {gameState === GameState.PLAYING && (
          // Use key to force reset of state when round changes
          <GameUI 
            key={currentRoundIndex}
            movie={MOVIES[currentRoundIndex]} 
            onGameOver={handleRoundOver}
            onNext={nextLevel}
          />
        )}

        {gameState === GameState.WON && (
          <div className="text-center max-w-lg animate-bounce-in">
             <div className="inline-block relative mb-6">
                <i className="fas fa-star text-6xl text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]"></i>
                <i className="fas fa-star text-4xl text-yellow-400 absolute -top-2 -right-8 animate-pulse"></i>
                <i className="fas fa-star text-4xl text-yellow-400 absolute -bottom-2 -left-8 animate-pulse delay-75"></i>
             </div>
             <h2 className="text-4xl font-bold mb-4 font-mono uppercase">That's a Wrap!</h2>
             <p className="text-xl text-slate-300 mb-8">Final Box Office Score: <span className="text-green-400 font-bold">{score}</span></p>
             <button 
              onClick={() => setGameState(GameState.MENU)}
              className="px-8 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg font-bold text-white transition-colors uppercase tracking-widest text-sm"
            >
              Back to Studio
            </button>
          </div>
        )}
      </main>
      
      <footer className="py-4 text-center text-slate-700 text-xs font-mono">
         MovieMind &bull; Powered by Google Gemini
      </footer>
    </div>
  );
}

export default App;