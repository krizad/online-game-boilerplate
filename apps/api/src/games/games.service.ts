import { Injectable } from '@nestjs/common';
import { RoomState, RoomStatus, UserState, OXGameState, OXPlayer } from '@repo/types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GamesService {
  private rooms: Map<string, RoomState> = new Map();

  createRoom(hostId: string): RoomState {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const room: RoomState = {
      id: uuidv4(),
      code,
      status: RoomStatus.LOBBY,
      roomHostId: hostId,
      players: [],
      createdAt: new Date(),
      config: {
        hostSelection: 'ROUND_ROBIN',
        timerMin: 3
      },
      gameState: {}
    };
    this.rooms.set(code, room);
    return room;
  }

  joinRoom(code: string, user: Omit<UserState, 'score' | 'roomId'>): RoomState | null {
    const room = this.rooms.get(code);
    if (!room) return null;

    const existingPlayer = room.players.find(p => p.socketId === user.socketId);
    if (!existingPlayer) {
      room.players.push({
        ...user,
        score: 0,
        roomId: room.id,
      });
    }

    this.rooms.set(code, room);
    return room;
  }

  leaveRoom(clientId: string): RoomState | null {
    for (const [code, room] of this.rooms.entries()) {
      const playerIndex = room.players.findIndex(p => p.socketId === clientId);
      if (playerIndex !== -1) {
        room.players.splice(playerIndex, 1);
        
        if (room.players.length === 0) {
          this.rooms.delete(code);
          return null;
        }

        if (room.roomHostId === clientId) {
          room.roomHostId = room.players[0].socketId;
        }

        this.rooms.set(code, room);
        return room;
      }
    }
    return null;
  }

  getRoom(code: string): RoomState | undefined {
    return this.rooms.get(code);
  }

  startGame(code: string, requesterId: string): RoomState | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    if (room.roomHostId !== requesterId) return null; // Only Room Host can start
    if (room.players.length < 2) return null; // Need at least 2 players for OX

    room.status = RoomStatus.PLAYING;
    
    // Initialize OX Game State
    // Randomly assign X and O to the first two players
    const players = [...room.players].sort(() => Math.random() - 0.5);
    
    const gameState: OXGameState = {
      board: Array(9).fill(null),
      currentTurn: 'X',
      playerX: players[0].socketId,
      playerO: players[1].socketId,
      winner: null,
      winningLine: null
    };

    room.gameState = gameState;
    this.rooms.set(code, room);
    return room;
  }

  handleGameAction(code: string, requesterId: string, action: any): RoomState | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== RoomStatus.PLAYING) return null;

    const gameState = room.gameState as OXGameState;

    // Handle OX Specific Actions
    if (action.type === 'PLACE_MARK' && typeof action.index === 'number') {
      // Validate turn and player
      const isPlayerX = requesterId === gameState.playerX;
      const isPlayerO = requesterId === gameState.playerO;
      
      if (!isPlayerX && !isPlayerO) return null; // Spectator
      if (isPlayerX && gameState.currentTurn !== 'X') return null; // Not X's turn
      if (isPlayerO && gameState.currentTurn !== 'O') return null; // Not O's turn
      
      const idx = action.index;
      if (idx < 0 || idx > 8 || gameState.board[idx] !== null || gameState.winner) {
        return null; // Invalid move
      }

      // Apply move
      gameState.board[idx] = gameState.currentTurn;

      // Check win/draw
      const winResult = this.checkWin(gameState.board);
      if (winResult) {
        gameState.winner = winResult.winner;
        gameState.winningLine = winResult.line;
        room.status = RoomStatus.FINISHED;
        
        // Update scores
        if (gameState.winner === 'X') {
          const px = room.players.find(p => p.socketId === gameState.playerX);
          if (px) px.score += 1;
        } else if (gameState.winner === 'O') {
          const po = room.players.find(p => p.socketId === gameState.playerO);
          if (po) po.score += 1;
        }

      } else if (!gameState.board.includes(null)) {
        gameState.winner = 'DRAW';
        room.status = RoomStatus.FINISHED;
      } else {
        // Switch turn
        gameState.currentTurn = gameState.currentTurn === 'X' ? 'O' : 'X';
      }

      room.gameState = gameState;
      this.rooms.set(code, room);
      return room;
    }

    return null;
  }

  private checkWin(board: OXPlayer[]): { winner: 'X' | 'O', line: number[] } | null {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a] as 'X' | 'O', line: [a, b, c] };
      }
    }
    return null;
  }

  endGame(code: string, requesterId: string): RoomState | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== RoomStatus.PLAYING) return null;
    if (room.roomHostId !== requesterId) return null; 

    room.status = RoomStatus.FINISHED;
    this.rooms.set(code, room);
    return room;
  }

  resetGame(code: string, requesterId: string): RoomState | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== RoomStatus.FINISHED) return null;

    if (room.roomHostId !== requesterId) return null;

    // reset room state
    room.status = RoomStatus.LOBBY;
    room.endTime = undefined;
    room.gameState = {};
    
    // clear user data
    room.players.forEach(p => {
      p.data = undefined;
    });

    this.rooms.set(code, room);
    return room;
  }

  updateConfig(code: string, requesterId: string, config: Partial<RoomState['config']>): RoomState | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== RoomStatus.LOBBY) return null;

    if (room.roomHostId !== requesterId) return null; // Only Room Host can update config
    
    room.config = { ...room.config, ...config };
    this.rooms.set(code, room);
    return room;
  }
}
