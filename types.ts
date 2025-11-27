export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST'
}

export interface EyeRegion {
  y: number;
  h: number;
}

export interface MovieItem {
  id: string;
  title: string;
  plot: string; // The description/clue
  genre: string;
  director: string;
  year: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface GuessResult {
  isCorrect: boolean;
  message: string;
}

export interface Message {
  role: 'user' | 'ai' | 'system';
  content: string;
}