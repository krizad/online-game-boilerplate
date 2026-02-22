export enum RoomStatus {
  LOBBY = 'LOBBY',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED',
}

// Socket Constants
export const SOCKET_EVENTS = {
  JOIN_ROOM: 'join_room',
  ROOM_STATE_UPDATED: 'room_state_updated',
  START_GAME: 'start_game',
  GAME_ACTION: 'game_action',
  TIMER_UPDATE: 'timer_update',
  RESET_GAME: 'reset_game',
  UPDATE_CONFIG: 'update_config',
  ERROR: 'error',
} as const;

export interface UserState {
  id: string;
  name: string;
  socketId: string;
  score: number;
  roomId: string;
  hasBeenHost?: boolean;
  data?: any; // generic game-specific user data
}

export interface RoomConfig {
  hostSelection: 'ROUND_ROBIN' | 'RANDOM' | 'FIXED';
  timerMin: number;
}

// OX Game Specific Types for Boilerplate Example
export type OXPlayer = 'X' | 'O' | null;

export interface OXGameState {
  board: OXPlayer[]; // Array of 9, null means empty
  currentTurn: 'X' | 'O';
  playerX: string | null; // socketId
  playerO: string | null; // socketId
  winner: 'X' | 'O' | 'DRAW' | null;
  winningLine: number[] | null;
}

export interface RoomState {
  id: string;
  code: string;
  status: RoomStatus;
  roomHostId: string;
  players: UserState[];
  createdAt: Date;
  endTime?: number;
  config: RoomConfig;
  gameState?: OXGameState | any; // Type-safe example for OX, fallback to any
}
