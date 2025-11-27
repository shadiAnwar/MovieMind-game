import React, { useState, useEffect, useRef } from 'react';
import { MovieItem, GuessResult, Message } from '../types';
import { checkGuessWithAI, generateHint } from '../services/gemini';

interface GameUIProps {
  movie: MovieItem;
  onGameOver: (won: boolean) => void;
  onNext: () => void;
}

export const GameUI: React.FC<GameUIProps> = ({ movie, onGameOver, onNext }) => {
  const [guess, setGuess] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [hintsUsed, setHintsUsed] = useState(0);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || isProcessing || gameStatus !== 'playing') return;

    setIsProcessing(true);
    const userGuess = guess;
    setGuess('');
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userGuess }]);

    try {
      const result: GuessResult = await checkGuessWithAI(movie.title, userGuess);

      if (result.isCorrect) {
        setGameStatus('won');
        setMessages(prev => [...prev, { role: 'ai', content: result.message }]);
        onGameOver(true);
      } else {
        // Wrong guess
        setMessages(prev => [...prev, { role: 'ai', content: result.message }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'system', content: "Something went wrong checking your answer." }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const requestHint = async () => {
    if (isProcessing || gameStatus !== 'playing') return;
    setIsProcessing(true);
    setHintsUsed(prev => prev + 1);
    
    const difficulty = hintsUsed === 0 ? 'hard' : 'easy';
    const hint = await generateHint(movie.title, difficulty);
    
    setMessages(prev => [...prev, { role: 'system', content: `DIRECTOR'S NOTE: ${hint}` }]);
    setIsProcessing(false);
  };

  const giveUp = () => {
    setGameStatus('lost');
    setMessages(prev => [...prev, { role: 'system', content: `The movie was: ${movie.title}` }]);
    onGameOver(false);
  };

  return (
    <div className="max-w-4xl mx-auto w-full p-4 flex flex-col md:flex-row gap-6 h-[85vh]">
      
      {/* Left Column: Info/Dossier Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="w-full max-w-md bg-[#fffdf0] text-slate-900 p-8 rounded-sm shadow-2xl relative transform -rotate-1 transition-transform hover:rotate-0 duration-500 min-h-[400px] flex flex-col border border-stone-300">
            {/* Paper texture effect */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-30 pointer-events-none rounded-sm"></div>
            
            {/* Header / Letterhead */}
            <div className="flex justify-between items-start mb-6 border-b-2 border-stone-800 pb-2">
                <div>
                     <div className="text-3xl font-bold font-mono tracking-tighter uppercase">Script<br/>Review</div>
                </div>
                <div className="text-right">
                    <div className="font-mono text-xs text-stone-500">PROJECT ID</div>
                    <div className="font-mono font-bold text-xl">#{movie.id.padStart(3, '0')}-A</div>
                </div>
            </div>
            
            {/* Content */}
            <div className="relative z-10 flex-1 flex flex-col space-y-4">
                
                <div className="flex gap-4">
                    <div className="flex-1">
                        <h4 className="font-mono text-[10px] text-stone-500 uppercase tracking-widest mb-1">Director</h4>
                        <div className="font-serif font-bold text-lg border-b border-stone-300 pb-1">{movie.director}</div>
                    </div>
                    <div>
                        <h4 className="font-mono text-[10px] text-stone-500 uppercase tracking-widest mb-1">Year</h4>
                        <div className="font-mono text-lg border-b border-stone-300 pb-1">{movie.year}</div>
                    </div>
                </div>

                <div>
                    <h4 className="font-mono text-[10px] text-stone-500 uppercase tracking-widest mb-1">Genre</h4>
                     <span className="text-xs px-2 py-1 bg-stone-800 text-white rounded uppercase tracking-wider font-bold">
                        {movie.genre}
                    </span>
                </div>

                <div className="flex-1 mt-4">
                    <h4 className="font-mono text-[10px] text-stone-500 uppercase tracking-widest mb-2">Logline / Synopsis</h4>
                    <p className="font-serif text-lg leading-relaxed text-stone-800 italic">
                        "{movie.plot}"
                    </p>
                </div>
            </div>

             {/* Footer Stamp */}
             <div className="mt-6 pt-4 border-t-2 border-stone-300 flex justify-between items-center opacity-60">
                 <div className="flex items-center gap-2 text-stone-500">
                    <i className="fas fa-film"></i>
                    <span className="font-mono text-xs uppercase">Studio Confidential</span>
                 </div>
                 <div className="font-mono text-xs uppercase">
                    Difficulty: {movie.difficulty}
                 </div>
            </div>
        </div>

        {gameStatus !== 'playing' && (
          <div className="mt-8 animate-fade-in-up w-full max-w-md">
            <div className={`p-6 rounded-xl border-2 shadow-2xl backdrop-blur-md ${gameStatus === 'won' ? 'bg-green-900/80 border-green-500/50' : 'bg-red-900/80 border-red-500/50'}`}>
                <h2 className={`text-3xl font-bold mb-2 retro-font text-center ${gameStatus === 'won' ? 'text-green-400' : 'text-red-400'}`}>
                {gameStatus === 'won' ? 'BOX OFFICE HIT' : 'FLOP'}
                </h2>
                <p className="text-center text-slate-300 mb-6 text-lg">Title: <span className="font-bold text-white text-2xl block mt-1">{movie.title}</span></p>
                <button 
                onClick={onNext}
                className="w-full py-4 px-6 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-200 transition-colors shadow-lg shadow-white/10 flex items-center justify-center gap-2"
                >
                <span>Next Feature</span> <i className="fas fa-arrow-right"></i>
                </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Game Controls & Chat */}
      <div className="flex-1 flex flex-col bg-slate-800/80 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl backdrop-blur-md">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-700 bg-slate-900/80 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${gameStatus === 'playing' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Production Chat</h3>
            </div>
            {gameStatus === 'playing' && (
                <div className="flex gap-2">
                    <button 
                        onClick={requestHint} 
                        disabled={isProcessing}
                        className="px-3 py-1.5 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-lg transition-colors text-xs font-bold uppercase tracking-wide flex items-center gap-2"
                    >
                        <i className="fas fa-lightbulb"></i> Hint ({hintsUsed})
                    </button>
                    <button 
                        onClick={giveUp}
                        className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-colors text-xs font-bold uppercase tracking-wide"
                    >
                        Give Up
                    </button>
                </div>
            )}
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-900/30">
            {messages.length === 0 && (
                <div className="text-center text-slate-500 mt-10">
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                        <i className="fas fa-video text-2xl opacity-50"></i>
                    </div>
                    <p className="font-mono text-sm">Loading script...</p>
                    <p className="text-lg font-bold text-slate-400 mt-2">Name that movie!</p>
                </div>
            )}
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`
                        max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm
                        ${msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-br-none' 
                            : msg.role === 'system'
                                ? 'bg-yellow-900/30 text-yellow-200 border border-yellow-700/50'
                                : 'bg-slate-700 text-slate-200 rounded-bl-none'
                        }
                    `}>
                        {msg.role === 'system' && <i className="fas fa-bullhorn mr-2 opacity-50"></i>}
                        {msg.content}
                    </div>
                </div>
            ))}
            {isProcessing && (
                 <div className="flex justify-start">
                    <div className="bg-slate-700 rounded-2xl rounded-bl-none px-4 py-3">
                        <div className="flex gap-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleGuess} className="p-4 bg-slate-900/90 border-t border-slate-700">
            <div className="relative">
                <input
                    type="text"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    placeholder={gameStatus === 'playing' ? "Enter movie title..." : "Credits rolling..."}
                    disabled={gameStatus !== 'playing' || isProcessing}
                    className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl py-3 pl-4 pr-12 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50 font-mono"
                    autoFocus
                />
                <button 
                    type="submit"
                    disabled={!guess.trim() || gameStatus !== 'playing' || isProcessing}
                    className="absolute right-2 top-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-0 disabled:pointer-events-none transition-all"
                >
                    <i className="fas fa-ticket-alt text-sm"></i>
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};