"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";
import { RoomStatus, OXGameState } from "@repo/types";
import { Toaster, toast } from "react-hot-toast";

const ANIMAL_EMOJIS = [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐯",
  "🦁",
  "🐮",
  "🐷",
  "🐸",
  "🐵",
  "🐔",
  "🐧",
  "🐦",
  "🐤",
  "🦉",
  "🦇",
  "🐺",
  "🐗",
  "🐴",
  "🦄",
  "🐝",
  "🐛",
  "🦋",
  "🐌",
  "🐞",
  "🐜",
  "🦟",
  "🐢",
  "🐍",
  "🦎",
  "🦖",
  "🦕",
  "🐙",
  "🦑",
  "🦐",
  "🦞",
  "🦀",
  "🐡",
  "🐠",
  "🐟",
  "🐬",
  "🐳",
  "🐋",
  "🦈",
  "🐊",
  "🐅",
  "🐆",
  "🦓",
  "🦍",
  "🦧",
  "🦣",
  "🐘",
  "🦛",
  "🦏",
  "🐪",
  "🐫",
  "🦒",
  "🦘",
  "🦬",
  "🐃",
  "🐂",
  "🐄",
  "🐎",
  "🐖",
  "🐏",
  "🐑",
  "🦙",
  "🐐",
  "🦌",
  "🐕",
  "🐩",
  "🦮",
  "🐕‍🦺",
  "🐈",
  "🐈‍⬛",
  "🐓",
  "🦃",
  "🦚",
  "🦜",
  "🦢",
  "🦩",
  "🕊",
  "🐇",
  "🦝",
  "🦨",
  "🦡",
  "🦦",
  "🦥",
  "🐁",
  "🐀",
  "🐿",
  "🦔",
];

function getAvatarEmoji(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % ANIMAL_EMOJIS.length;
  return ANIMAL_EMOJIS[index];
}

function GameLobby() {
  const { connect, connected, room, myName, setName, createRoom, joinRoom, startGame, sendAction } = useGameStore();
  const searchParams = useSearchParams();
  const roomQuery = searchParams.get("room");

  const [joinCode, setJoinCode] = useState(roomQuery || "");

  useEffect(() => {
    connect();
  }, [connect]);

  if (!connected) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 md:p-24 bg-slate-950">
        <h1 className="text-4xl font-bold animate-pulse text-slate-400">Connecting...</h1>
      </main>
    );
  }

  if (!room) {
    if (roomQuery) {
      return (
        <main className="flex min-h-dvh flex-col items-center justify-center p-4 sm:p-6 bg-slate-950 text-slate-200 relative">
          <div className="w-full max-w-md p-6 sm:p-8 bg-slate-900 border border-indigo-500/30 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-indigo-500 to-purple-500"></div>
            <div className="flex justify-center mb-4 mt-2">
              <div className="w-20 h-20 rounded-2xl shadow-lg shadow-indigo-500/20 border border-slate-700 bg-indigo-600 flex items-center justify-center flex-col">
                <span className="text-3xl">🎮</span>
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-center mb-2 tracking-tighter text-white">You've been invited!</h1>
            <p className="text-center text-slate-400 mb-8 font-medium">
              Join room <span className="text-indigo-400 font-mono font-bold">{roomQuery.toUpperCase()}</span>
            </p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Display Name</label>
                <input
                  type="text"
                  value={myName}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && myName && joinCode.length >= 4) {
                      joinRoom(joinCode);
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-center text-lg shadow-inner"
                  placeholder="Enter your name to play"
                  autoFocus
                />
              </div>

              <button onClick={() => joinRoom(joinCode)} disabled={!myName || joinCode.length < 4} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xl py-4 rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2">
                Enter Game
              </button>

              <button
                onClick={() => {
                  window.history.replaceState({}, document.title, window.location.pathname);
                  setJoinCode("");
                }}
                className="w-full text-slate-500 hover:text-slate-300 font-medium text-sm transition-colors py-2"
              >
                Or create your own room
              </button>
            </div>
          </div>
        </main>
      );
    }

    return (
      <main className="flex min-h-dvh flex-col items-center justify-center p-4 sm:p-6 bg-slate-950 text-slate-200 relative">
        <div className="w-full max-w-md p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-4xl shadow-2xl shadow-indigo-500/20 border border-slate-700 bg-indigo-600 flex items-center justify-center">
              <span className="text-5xl">OX</span>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-center mb-8 tracking-tighter bg-linear-to-br from-indigo-400 to-purple-500 bg-clip-text text-transparent">TIC TAC TOE</h1>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Display Name</label>
              <input type="text" value={myName} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" placeholder="Enter your name" />
            </div>

            <button onClick={createRoom} disabled={!myName} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-indigo-500/20">
              Create New Room
            </button>

            <div className="relative flex items-center py-2">
              <div className="grow border-t border-slate-800"></div>
              <span className="shrink-0 mx-4 text-slate-500 text-sm font-medium">OR</span>
              <div className="grow border-t border-slate-800"></div>
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && myName && joinCode.length >= 4) {
                    joinRoom(joinCode);
                  }
                }}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-mono uppercase font-bold text-center"
                placeholder="ROOM CODE"
                maxLength={6}
              />
              <button onClick={() => joinRoom(joinCode)} disabled={!myName || joinCode.length < 4} className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-6 rounded-xl transition-colors">
                Join
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Type inference for the OX game state
  const gameState = room.gameState as OXGameState | undefined;

  // Game Helpers
  const myPlayerType = gameState?.playerX === useGameStore.getState().socketId ? "X" : gameState?.playerO === useGameStore.getState().socketId ? "O" : "Spectator";
  const isMyTurn = myPlayerType !== "Spectator" && gameState?.currentTurn === myPlayerType && room.status === RoomStatus.PLAYING;

  return (
    <main className="flex min-h-dvh flex-col items-center p-2 sm:p-4 bg-slate-950 text-slate-200">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-2 sm:gap-4 flex-1 relative">
        <header className="flex-none flex items-center justify-between gap-4 p-2 sm:p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl z-10 w-full">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap w-full">
            <div className="w-8 h-8 rounded-lg shadow-sm border border-slate-700 bg-indigo-600 flex items-center justify-center flex-col text-sm">🎮</div>
            <span className="text-xs font-medium text-slate-500 hidden sm:block">Room</span>
            <span className="text-xl sm:text-2xl font-black font-mono tracking-widest text-indigo-400 leading-none">{room.code}</span>
            <button
              onClick={() => {
                const inviteLink = `${window.location.origin}/?room=${room.code}`;
                if (navigator.clipboard) {
                  navigator.clipboard
                    .writeText(inviteLink)
                    .then(() => {
                      toast.success("Invite link copied!");
                    })
                    .catch(() => {
                      toast.error("Failed to copy link!");
                    });
                } else {
                  // Fallback for non-secure contexts (HTTP)
                  const textArea = document.createElement("textarea");
                  textArea.value = inviteLink;
                  textArea.style.position = "absolute";
                  textArea.style.left = "-999999px";
                  document.body.appendChild(textArea);
                  textArea.select();
                  try {
                    document.execCommand("copy");
                    toast.success("Invite link copied!");
                  } catch (error) {
                    console.error("Fallback copy failed", error);
                    toast.error("Failed to copy link!");
                  } finally {
                    textArea.remove();
                  }
                }
              }}
              className="bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 font-bold px-2.5 py-1.5 rounded-lg transition-colors text-xs flex items-center gap-1.5 sm:ml-2"
              title="Copy Invite Link"
            >
              <span className="hidden sm:inline">Copy Link</span>
            </button>
          </div>
        </header>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-2 sm:gap-4">
          {/* Game Area (Pushed to top on mobile via order, or we can just let flex handle it normally but give Sidebar less height) */}
          <div className="flex-1 flex flex-col bg-slate-900/80 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xl min-h-[350px] order-1 md:order-2">
            {/* LOBBY */}
            {room.status === RoomStatus.LOBBY && (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 min-h-[150px]">
                <h4 className="text-lg font-black uppercase text-indigo-400 tracking-widest bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20">Waiting Room</h4>
                <p className="text-slate-400 text-sm text-center">Waiting for players to join (Need 2)</p>

                {useGameStore.getState().socketId === room.roomHostId ? (
                  <button onClick={startGame} disabled={room.players.length < 2} className="w-full max-w-[250px] bg-green-600 hover:bg-green-500 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-lg py-4 rounded-xl transition-all uppercase tracking-widest shadow-lg shadow-green-900/20">
                    Start Game
                  </button>
                ) : (
                  <div className="w-full max-w-xs bg-slate-800/50 text-slate-400 border border-slate-800 font-bold text-sm py-4 rounded-xl text-center uppercase tracking-widest">Waiting for Room Host</div>
                )}
              </div>
            )}

            {/* PLAYING OX GRID */}
            {room.status === RoomStatus.PLAYING && gameState && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 min-h-0 py-2 sm:py-4">
                <div className="flex items-center justify-center gap-2 sm:gap-4 w-full">
                  <span className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-black text-sm sm:text-lg border transition-all ${gameState.currentTurn === "X" ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)] scale-105" : "bg-slate-800 border-slate-700 text-slate-500"}`}>Player X</span>
                  <span className="text-slate-500 text-xs sm:text-base font-bold">VS</span>
                  <span className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-black text-sm sm:text-lg border transition-all ${gameState.currentTurn === "O" ? "bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.5)] scale-105" : "bg-slate-800 border-slate-700 text-slate-500"}`}>Player O</span>
                </div>

                <div className="mt-1 text-xs sm:text-sm font-medium text-center h-6">
                  {myPlayerType === "Spectator" ? <span className="text-slate-400">You are spectating. Current turn: {gameState.currentTurn}</span> : isMyTurn ? <span className="text-emerald-400 animate-pulse font-black uppercase tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 inline-block">It's Your Turn!</span> : <span className="text-slate-400">Waiting for {gameState.currentTurn} to play...</span>}
                </div>

                <div className="grid grid-cols-3 grid-rows-3 gap-2 sm:gap-3 bg-slate-800 p-3 sm:p-4 rounded-2xl shadow-inner mt-2 sm:mt-4 w-full max-w-[320px] sm:max-w-[400px] aspect-square mx-auto">
                  {gameState.board.map((cell, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendAction({ type: "PLACE_MARK", index: idx })}
                      disabled={!isMyTurn || cell !== null}
                      className={`w-full h-full flex items-center justify-center text-5xl sm:text-7xl font-black rounded-xl transition-all
                        ${cell === undefined || cell === null ? "bg-slate-900 active:bg-slate-700 hover:bg-slate-800 cursor-pointer border border-slate-700 shadow-sm" : cell === "X" ? "bg-indigo-950/50 text-indigo-400 border border-indigo-500/30" : "bg-rose-950/50 text-rose-400 border border-rose-500/30"}
                        ${!isMyTurn && cell === null ? "cursor-not-allowed! opacity-60" : ""}`}
                    >
                      {cell}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FINISHED RESULT */}
            {room.status === RoomStatus.FINISHED && gameState && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 min-h-0 py-2 sm:py-4">
                <h4 className="text-base sm:text-lg font-black uppercase text-yellow-400 tracking-widest bg-yellow-500/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border border-yellow-500/20 mb-2">Game Over</h4>

                {gameState.winner === "DRAW" ? (
                  <div className="text-center p-6 border-2 border-slate-700 rounded-2xl animate-in zoom-in w-full max-w-[280px] sm:max-w-sm">
                    <span className="text-4xl text-slate-400 mb-2 block">🤝</span>
                    <h5 className="text-3xl font-black text-slate-200">It's a Draw!</h5>
                  </div>
                ) : (
                  <div className={`text-center p-6 border-2 rounded-2xl animate-in zoom-in w-full max-w-[280px] sm:max-w-sm shadow-2xl ${gameState.winner === "X" ? "border-indigo-500/50 bg-indigo-500/10" : "border-rose-500/50 bg-rose-500/10"}`}>
                    <span className={`text-6xl mb-2 font-black block drop-shadow-lg ${gameState.winner === "X" ? "text-indigo-400" : "text-rose-400"}`}>{gameState.winner}</span>
                    <h5 className="text-3xl font-black text-white">WINS!</h5>

                    {/* Tiny board showing winning line */}
                    <div className="grid grid-cols-3 grid-rows-3 gap-1 bg-slate-950 p-2 rounded-lg w-20 mx-auto mt-4 border border-slate-800 aspect-square">
                      {gameState.board.map((cell, idx) => (
                        <div key={idx} className={`w-full h-full rounded flex items-center justify-center font-bold text-[10px] sm:text-xs ${gameState.winningLine?.includes(idx) ? (gameState.winner === "X" ? "bg-indigo-500 text-white shadow-[0_0_8px_rgba(99,102,241,0.8)]" : "bg-rose-500 text-white shadow-[0_0_8px_rgba(244,63,94,0.8)]") : "bg-slate-800 text-slate-600"}`}>
                          {cell}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {useGameStore.getState().socketId === room.roomHostId && (
                  <div className="w-full max-w-[250px] mt-6">
                    <button onClick={() => useGameStore.getState().resetRoom()} className="w-full bg-yellow-600 hover:bg-yellow-500 active:scale-95 text-slate-950 font-black text-lg py-4 rounded-xl transition-all uppercase tracking-widest shadow-xl shadow-yellow-900/20">
                      Play Again
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Players Sidebar (Below game on mobile, beside game on desktop) */}
          <div className="flex-none h-44 md:h-auto md:flex-1 md:max-w-[260px] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-4 shadow-xl overflow-hidden order-2 md:order-1">
            <div className="flex flex-none items-center justify-between mb-2">
              <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Players</h3>
              <span className="bg-slate-800 px-2 py-0.5 rounded-full text-[10px] text-indigo-400 font-black border border-slate-700">{room.players.length}</span>
            </div>

            <div className="flex-1 overflow-auto border border-slate-800/50 rounded-xl relative bg-slate-950/20">
              <table className="w-full text-sm text-left relative">
                <thead className="text-[10px] text-slate-500 uppercase bg-slate-900/90 backdrop-blur-md sticky top-0 z-10 border-b border-slate-800/80 shadow-sm">
                  <tr>
                    <th className="px-3 py-2 font-bold tracking-wider">Player</th>
                    <th className="px-3 py-2 text-right font-bold tracking-wider">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                  {room.players.map((p) => (
                    <tr key={p.id} className="bg-slate-800/10 hover:bg-slate-800/40 transition-colors">
                      <td className="px-3 py-2 font-medium flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-sm shadow-inner shrink-0 border border-slate-700" title={p.name}>
                          {getAvatarEmoji(p.id)}
                        </span>
                        <div className="flex flex-col">
                          <span className="truncate max-w-[100px] text-slate-300">
                            {p.name}
                            {p.socketId === useGameStore.getState().socketId && <span className="text-[9px] font-bold text-indigo-400 ml-1">(YOU)</span>}
                          </span>

                          {/* Role Indicators */}
                          {(room.status === RoomStatus.PLAYING || room.status === RoomStatus.FINISHED) && gameState && <span className="text-[10px] text-slate-500">{p.socketId === gameState.playerX ? "Playing as X" : p.socketId === gameState.playerO ? "Playing as O" : "Spectator"}</span>}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-400 font-medium align-top">{p.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-col items-center justify-center p-6 md:p-24 bg-slate-950">
          <h1 className="text-4xl font-bold animate-pulse text-slate-400">Loading Lobby...</h1>
        </main>
      }
    >
      <GameLobby />
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: "bg-slate-900! text-slate-200! border! border-slate-800! font-bold! tracking-wide! rounded-xl",
          success: { iconTheme: { primary: "#10b981", secondary: "#1e293b" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#1e293b" } },
        }}
      />
    </Suspense>
  );
}
