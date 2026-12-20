import {useCallback, useEffect, useRef, useState} from 'react';
import {Download} from 'lucide-react';
import {
  ALIASES,
  capitalize,
  getRandomMove,
  getRoundResult,
  MOVES,
  PYTHON_FILENAME,
  PYTHON_SOURCE,
  type Move,
} from './data/pythonSource';
import {playClickSound, playOutcomeSound} from './lib/sound';
import {GameArena, type GameMode, type RoundRecord} from './components/GameArena';
import {PythonPanel, type ConsoleEntry, type PanelTab} from './components/PythonPanel';

const STORAGE_KEY = 'rps-python-state-v1';

interface SavedStats {
  wins: number;
  losses: number;
  ties: number;
  soundEnabled: boolean;
}

function loadSavedStats(): SavedStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {wins: 0, losses: 0, ties: 0, soundEnabled: true};
    const parsed = JSON.parse(raw) as Partial<SavedStats>;
    return {
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' ? parsed.losses : 0,
      ties: typeof parsed.ties === 'number' ? parsed.ties : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return {wins: 0, losses: 0, ties: 0, soundEnabled: true};
  }
}

function createInitialConsole(nextId: () => number): ConsoleEntry[] {
  return [
    {id: nextId(), kind: 'system', text: `$ python3 ${PYTHON_FILENAME}`},
    {id: nextId(), kind: 'output', text: 'Rock, Paper, Scissors!'},
    {id: nextId(), kind: 'system', text: 'Type rock (r), paper (p), scissors (s), score, or quit.'},
  ];
}

export default function App() {
  const idCounter = useRef(1);
  const nextId = useCallback(() => idCounter.current++, []);

  const initialStats = useRef<SavedStats>(loadSavedStats());
  const [mode, setMode] = useState<GameMode>('free');
  const [wins, setWins] = useState(initialStats.current.wins);
  const [losses, setLosses] = useState(initialStats.current.losses);
  const [ties, setTies] = useState(initialStats.current.ties);
  const [soundEnabled, setSoundEnabled] = useState(initialStats.current.soundEnabled);
  const [lastRound, setLastRound] = useState<RoundRecord | null>(null);
  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [matchWinner, setMatchWinner] = useState<'player' | 'computer' | null>(null);
  const [activeTab, setActiveTab] = useState<PanelTab>('code');
  const [isBusy, setIsBusy] = useState(false);
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>(() =>
    createInitialConsole(() => idCounter.current++),
  );

  useEffect(() => {
    try {
      const payload: SavedStats = {wins, losses, ties, soundEnabled};
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }, [wins, losses, ties, soundEnabled]);

  const appendConsole = useCallback((entries: Omit<ConsoleEntry, 'id'>[]) => {
    setConsoleEntries((prev) => [
      ...prev,
      ...entries.map((entry) => ({...entry, id: nextId()})),
    ]);
  }, [nextId]);

  const handleReset = useCallback((targetMode: GameMode = mode) => {
    setWins(0);
    setLosses(0);
    setTies(0);
    setLastRound(null);
    setHistory([]);
    setMatchWinner(null);
    setIsBusy(false);
    playClickSound(soundEnabled);
    appendConsole([
      {
        kind: 'system',
        text: targetMode === 'bo5' ? '\n--- New Best of 5 match started ---' : '\n--- Score reset ---',
      },
    ]);
  }, [appendConsole, mode, soundEnabled]);

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === mode) return;
      setMode(nextMode);
      handleReset(nextMode);
    },
    [handleReset, mode],
  );

  const playMove = useCallback(
    (player: Move) => {
      if (matchWinner || isBusy) return;

      setIsBusy(true);
      const computer = getRandomMove();
      const outcome = getRoundResult(player, computer);
      const round: RoundRecord = {
        id: nextId(),
        player,
        computer,
        outcome,
      };

      const nextWins = wins + (outcome === 'win' ? 1 : 0);
      const nextLosses = losses + (outcome === 'lose' ? 1 : 0);
      const nextTies = ties + (outcome === 'tie' ? 1 : 0);

      setWins(nextWins);
      setLosses(nextLosses);
      setTies(nextTies);
      setLastRound(round);
      setHistory((prev) => [round, ...prev]);

      if (mode === 'bo5') {
        if (nextWins >= 3) setMatchWinner('player');
        else if (nextLosses >= 3) setMatchWinner('computer');
      }

      const resultLine: Omit<ConsoleEntry, 'id'> =
        outcome === 'win'
          ? {kind: 'win', text: `You win! ${capitalize(player)} beats ${computer}.`}
          : outcome === 'lose'
            ? {kind: 'lose', text: `You lose. ${capitalize(computer)} beats ${player}.`}
            : {kind: 'tie', text: `It's a tie! Both chose ${player}.`};

      appendConsole([
        {kind: 'prompt', text: `\nYour move: ${player}`},
        {kind: 'output', text: `Computer chose: ${computer}`},
        resultLine,
      ]);

      playOutcomeSound(outcome, soundEnabled);
      window.setTimeout(() => setIsBusy(false), 120);
    },
    [appendConsole, isBusy, losses, matchWinner, mode, nextId, soundEnabled, ties, wins],
  );

  const handleCommandSubmit = useCallback(
    (rawInput: string) => {
      const normalized = rawInput.trim().toLowerCase();

      if (normalized === 'clear') {
        setConsoleEntries(createInitialConsole(nextId));
        return;
      }

      if (normalized === 'quit' || normalized === 'q' || normalized === 'exit') {
        appendConsole([
          {kind: 'prompt', text: `\nYour move: ${rawInput}`},
          {
            kind: 'system',
            text: `Final score — You: ${wins} | Computer: ${losses} | Ties: ${ties}`,
          },
          {kind: 'output', text: 'Thanks for playing!'},
        ]);
        return;
      }

      if (normalized === 'score') {
        appendConsole([
          {kind: 'prompt', text: `\nYour move: ${rawInput}`},
          {
            kind: 'output',
            text: `Score — You: ${wins} | Computer: ${losses} | Ties: ${ties}`,
          },
        ]);
        return;
      }

      const resolved = ALIASES[normalized] ?? (MOVES.includes(normalized as Move) ? (normalized as Move) : null);
      if (!resolved) {
        appendConsole([
          {kind: 'prompt', text: `\nYour move: ${rawInput}`},
          {kind: 'error', text: 'Invalid choice. Try rock, paper, scissors, or quit.'},
        ]);
        return;
      }

      if (matchWinner) {
        appendConsole([
          {kind: 'prompt', text: `\nYour move: ${rawInput}`},
          {kind: 'system', text: 'Match finished. Click Reset or Play Again to continue.'},
        ]);
        return;
      }

      playMove(resolved);
    },
    [appendConsole, losses, matchWinner, nextId, playMove, ties, wins],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === 'r') playMove('rock');
      else if (key === 'p') playMove('paper');
      else if (key === 's') playMove('scissors');
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playMove]);

  function handleDownloadScript() {
    const blob = new Blob([PYTHON_SOURCE], {type: 'text/x-python;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = PYTHON_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#14171F]">
      <header className="w-full border-b border-[#E2E6EC] bg-[#F4F5F7]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-semibold tracking-tight text-[#14171F] whitespace-nowrap shrink-0"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Rock Paper Scissors
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#555D6E]">
            <a
              href="#play"
              className="hover:text-[#14171F] transition-colors whitespace-nowrap shrink-0"
            >
              Play
            </a>
            <a
              href="#source"
              onClick={() => setActiveTab('code')}
              className="hover:text-[#14171F] transition-colors whitespace-nowrap shrink-0"
            >
              Python Source
            </a>
            <a
              href="#source"
              onClick={() => setActiveTab('console')}
              className="hover:text-[#14171F] transition-colors whitespace-nowrap shrink-0"
            >
              Console
            </a>
            <a
              href="#run-locally"
              className="hover:text-[#14171F] transition-colors whitespace-nowrap shrink-0"
            >
              How to Run
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2B5B84] rounded-lg hover:bg-[#224A6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2B5B84]"
          >
            <Download className="w-3.5 h-3.5" />
            Download .py
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 w-full max-w-[1200px] mx-auto px-6 py-10 sm:py-12">
        <div className="max-w-2xl mb-8">
          <h1
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#14171F] leading-[1.15]"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Simple Rock Paper Scissors in Python
          </h1>
          <p className="mt-2.5 text-[15px] sm:text-base text-[#555D6E] leading-relaxed">
            Play the game right here in your browser or copy and run the standalone Python 3 script using only the standard library.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <GameArena
            mode={mode}
            onModeChange={handleModeChange}
            wins={wins}
            losses={losses}
            ties={ties}
            lastRound={lastRound}
            history={history}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onPlay={playMove}
            onReset={() => handleReset(mode)}
            matchWinner={matchWinner}
            isBusy={isBusy}
          />

          <PythonPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            consoleEntries={consoleEntries}
            onCommandSubmit={handleCommandSubmit}
            onClearConsole={() => setConsoleEntries(createInitialConsole(nextId))}
          />
        </div>

        <section
          id="run-locally"
          className="mt-14 pt-8 border-t border-[#E2E6EC] grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div>
            <h2 className="text-base font-semibold text-[#14171F]">01. Save the file</h2>
            <p className="mt-1.5 text-sm text-[#555D6E] leading-relaxed">
              Click Download .py above or use the copy button to save{' '}
              <code className="font-mono text-[13px] text-[#14171F]">{PYTHON_FILENAME}</code> to any folder.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#14171F]">02. Run in your terminal</h2>
            <p className="mt-1.5 text-sm text-[#555D6E] leading-relaxed">
              Execute{' '}
              <code className="font-mono text-[13px] text-[#14171F]">python3 {PYTHON_FILENAME}</code>{' '}
              with no extra packages or setup required.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#14171F]">03. Play with shortcuts</h2>
            <p className="mt-1.5 text-sm text-[#555D6E] leading-relaxed">
              Enter <code className="font-mono text-[13px] text-[#14171F]">r</code>,{' '}
              <code className="font-mono text-[13px] text-[#14171F]">p</code>, or{' '}
              <code className="font-mono text-[13px] text-[#14171F]">s</code> for quick rounds,{' '}
              <code className="font-mono text-[13px] text-[#14171F]">score</code> to check totals, or{' '}
              <code className="font-mono text-[13px] text-[#14171F]">quit</code> to exit.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
