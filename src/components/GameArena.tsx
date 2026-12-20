import {RotateCcw, Volume2, VolumeX} from 'lucide-react';
import {
  capitalize,
  MOVE_ACTION,
  MOVES,
  type Move,
  type Outcome,
} from '../data/pythonSource';
import {MoveIcon} from './MoveIcons';

export type GameMode = 'free' | 'bo5';

export interface RoundRecord {
  id: number;
  player: Move;
  computer: Move;
  outcome: Outcome;
}

interface GameArenaProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  wins: number;
  losses: number;
  ties: number;
  lastRound: RoundRecord | null;
  history: RoundRecord[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlay: (move: Move) => void;
  onReset: () => void;
  matchWinner: 'player' | 'computer' | null;
  isBusy: boolean;
}

const SHORTCUT_KEY: Record<Move, string> = {
  rock: 'R',
  paper: 'P',
  scissors: 'S',
};

function getOutcomeHeadline(round: RoundRecord | null, matchWinner: 'player' | 'computer' | null): {
  title: string;
  detail: string;
  tone: string;
} {
  if (matchWinner === 'player') {
    return {
      title: 'Match won',
      detail: 'You reached 3 wins first. Start a new match anytime.',
      tone: 'text-[#166534]',
    };
  }
  if (matchWinner === 'computer') {
    return {
      title: 'Computer won the match',
      detail: 'The computer reached 3 wins first. Give it another go.',
      tone: 'text-[#991B1B]',
    };
  }
  if (!round) {
    return {
      title: 'Choose your move',
      detail: 'Click a button below or press R, P, or S on your keyboard.',
      tone: 'text-[#14171F]',
    };
  }
  if (round.outcome === 'win') {
    return {
      title: 'You win',
      detail: `${capitalize(round.player)} ${MOVE_ACTION[round.player]} ${round.computer}.`,
      tone: 'text-[#166534]',
    };
  }
  if (round.outcome === 'lose') {
    return {
      title: 'You lose',
      detail: `${capitalize(round.computer)} ${MOVE_ACTION[round.computer]} ${round.player}.`,
      tone: 'text-[#991B1B]',
    };
  }
  return {
    title: 'Tie round',
    detail: `Both chose ${round.player}.`,
    tone: 'text-[#2B5B84]',
  };
}

export function GameArena({
  mode,
  onModeChange,
  wins,
  losses,
  ties,
  lastRound,
  history,
  soundEnabled,
  onToggleSound,
  onPlay,
  onReset,
  matchWinner,
  isBusy,
}: GameArenaProps) {
  const status = getOutcomeHeadline(lastRound, matchWinner);
  const recentHistory = history.slice(0, 6);

  return (
    <section
      id="play"
      aria-label="Interactive Rock Paper Scissors game"
      className="flex flex-col justify-between bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ECEFF3]">
          <div
            className="flex items-center gap-1 p-1 bg-[#F1F3F6] rounded-lg"
            role="tablist"
            aria-label="Game mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'free'}
              onClick={() => onModeChange('free')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
                mode === 'free'
                  ? 'bg-white text-[#14171F] shadow-sm'
                  : 'text-[#555D6E] hover:text-[#14171F]'
              }`}
            >
              Free Play
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bo5'}
              onClick={() => onModeChange('bo5')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
                mode === 'bo5'
                  ? 'bg-white text-[#14171F] shadow-sm'
                  : 'text-[#555D6E] hover:text-[#14171F]'
              }`}
            >
              Best of 5
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 text-xs sm:text-sm font-mono tabular-nums text-[#555D6E]"
              aria-live="polite"
            >
              <span>
                You <strong className="font-semibold text-[#14171F]">{wins}</strong>
              </span>
              <span aria-hidden="true" className="text-[#C5CCD6]">·</span>
              <span>
                CPU <strong className="font-semibold text-[#14171F]">{losses}</strong>
              </span>
              <span aria-hidden="true" className="text-[#C5CCD6]">·</span>
              <span>
                Ties <strong className="font-semibold text-[#14171F]">{ties}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="p-2 rounded-lg text-[#555D6E] hover:text-[#14171F] hover:bg-[#F1F3F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="py-8 sm:py-10">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-xs font-medium text-[#555D6E]">You</span>
              <div
                key={lastRound ? `p-${lastRound.id}` : 'p-idle'}
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex items-center justify-center transition-colors ${
                  lastRound ? 'animate-hand-reveal' : ''
                } ${
                  lastRound?.outcome === 'win'
                    ? 'bg-[#ECFDF3] text-[#166534]'
                    : lastRound?.outcome === 'lose'
                      ? 'bg-[#FEF2F2] text-[#991B1B]'
                      : lastRound?.outcome === 'tie'
                        ? 'bg-[#EEF4F9] text-[#2B5B84]'
                        : 'bg-[#F4F5F7] text-[#858E9E]'
                }`}
              >
                {lastRound ? (
                  <MoveIcon move={lastRound.player} className="w-12 h-12 sm:w-14 sm:h-14" />
                ) : (
                  <span className="font-mono text-2xl font-medium">?</span>
                )}
              </div>
              <span className="text-sm font-medium text-[#14171F] min-h-[20px]">
                {lastRound ? capitalize(lastRound.player) : 'Waiting'}
              </span>
            </div>

            <span className="text-xs font-mono text-[#858E9E] select-none">vs</span>

            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-xs font-medium text-[#555D6E]">Computer</span>
              <div
                key={lastRound ? `c-${lastRound.id}` : 'c-idle'}
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex items-center justify-center transition-colors ${
                  lastRound ? 'animate-hand-reveal' : ''
                } ${
                  lastRound?.outcome === 'lose'
                    ? 'bg-[#ECFDF3] text-[#166534]'
                    : lastRound?.outcome === 'win'
                      ? 'bg-[#FEF2F2] text-[#991B1B]'
                      : lastRound?.outcome === 'tie'
                        ? 'bg-[#EEF4F9] text-[#2B5B84]'
                        : 'bg-[#F4F5F7] text-[#858E9E]'
                }`}
              >
                {lastRound ? (
                  <MoveIcon move={lastRound.computer} className="w-12 h-12 sm:w-14 sm:h-14" />
                ) : (
                  <span className="font-mono text-2xl font-medium">?</span>
                )}
              </div>
              <span className="text-sm font-medium text-[#14171F] min-h-[20px]">
                {lastRound ? capitalize(lastRound.computer) : 'Ready'}
              </span>
            </div>
          </div>

          <div className="mt-7 text-center min-h-[54px]" aria-live="polite">
            <p className={`text-xl sm:text-2xl font-semibold tracking-tight ${status.tone}`} style={{fontFamily: 'var(--font-display)'}}>
              {status.title}
            </p>
            <p className="mt-1 text-sm text-[#555D6E]">{status.detail}</p>
          </div>
        </div>
      </div>

      <div>
        {matchWinner ? (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onReset}
              className="px-6 py-3 text-sm font-medium text-white bg-[#2B5B84] rounded-lg hover:bg-[#224A6B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2B5B84]"
            >
              Play Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {MOVES.map((move) => (
              <button
                key={move}
                type="button"
                disabled={isBusy}
                onClick={() => onPlay(move)}
                className="group flex flex-col items-center justify-center gap-2 min-h-[108px] px-3 py-4 rounded-xl bg-[#F8F9FB] text-[#14171F] border border-[#E2E6EC] hover:border-[#2B5B84] hover:bg-[#F1F6FA] active:scale-[0.97] disabled:opacity-60 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
              >
                <MoveIcon
                  move={move}
                  className="w-10 h-10 text-[#2B5B84] transition-transform duration-150 group-hover:-translate-y-0.5"
                />
                <span className="text-sm font-medium whitespace-nowrap">
                  {capitalize(move)}
                </span>
                <span className="text-[11px] font-mono text-[#6B7280]">
                  Key {SHORTCUT_KEY[move]}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-[#ECEFF3] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#555D6E] font-mono tabular-nums truncate">
            {recentHistory.length === 0 ? (
              <span>No rounds played yet</span>
            ) : (
              <span>
                Recent:{' '}
                {recentHistory.map((item, idx) => (
                  <span key={item.id}>
                    {idx > 0 && <span className="text-[#C5CCD6]"> · </span>}
                    <span
                      className={
                        item.outcome === 'win'
                          ? 'text-[#166534]'
                          : item.outcome === 'lose'
                            ? 'text-[#991B1B]'
                            : 'text-[#2B5B84]'
                      }
                    >
                      {item.outcome === 'win' ? 'W' : item.outcome === 'lose' ? 'L' : 'T'}
                    </span>
                  </span>
                ))}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#555D6E] hover:text-[#14171F] hover:bg-[#F1F3F6] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
