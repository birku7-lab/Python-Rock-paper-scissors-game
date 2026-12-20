import {useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {Check, Copy, Trash2} from 'lucide-react';
import {
  PYTHON_FILENAME,
  PYTHON_SOURCE,
} from '../data/pythonSource';

export type PanelTab = 'code' | 'console';

export interface ConsoleEntry {
  id: number;
  kind: 'prompt' | 'output' | 'win' | 'lose' | 'tie' | 'system' | 'error';
  text: string;
}

interface PythonPanelProps {
  activeTab: PanelTab;
  onTabChange: (tab: PanelTab) => void;
  consoleEntries: ConsoleEntry[];
  onCommandSubmit: (rawCommand: string) => void;
  onClearConsole: () => void;
}

const KEYWORDS = new Set([
  'import',
  'def',
  'if',
  'elif',
  'else',
  'return',
  'while',
  'in',
  'not',
  'break',
  'continue',
  'True',
  'False',
  'None',
]);

const BUILTINS = new Set(['print', 'input', 'str', 'random', 'choice', 'capitalize', 'strip', 'lower', 'get', 'play', 'get_result']);

function highlightPythonLine(line: string, lineIndex: number): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(f?"[^"]*"|'[^']*'|#.*$|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = 'text-[#DCE1EA]';

    if (token.startsWith('#')) {
      className = 'text-[#7C869B] italic';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('f"')) {
      className = 'text-[#9CD3A2]';
    } else if (KEYWORDS.has(token)) {
      className = 'text-[#E8B85C]';
    } else if (BUILTINS.has(token)) {
      className = 'text-[#7EB6E8]';
    } else if (/^\d+$/.test(token)) {
      className = 'text-[#E49B7A]';
    } else if (token === 'CHOICES' || token === 'ALIASES' || token === 'BEATS') {
      className = 'text-[#D6B0F0]';
    }

    tokens.push(
      <span key={`${lineIndex}-${keyCounter++}`} className={className}>
        {token}
      </span>,
    );
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }

  return tokens;
}

export function PythonPanel({
  activeTab,
  onTabChange,
  consoleEntries,
  onCommandSubmit,
  onClearConsole,
}: PythonPanelProps) {
  const [copied, setCopied] = useState(false);
  const [command, setCommand] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeTab === 'console') {
      endRef.current?.scrollIntoView({block: 'nearest'});
    }
  }, [consoleEntries, activeTab]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(PYTHON_SOURCE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = command.trim();
    if (!trimmed) return;
    onCommandSubmit(trimmed);
    setCommand('');
  }

  const lines = PYTHON_SOURCE.trimEnd().split('\n');

  return (
    <section
      id="source"
      aria-label="Python source code and interactive console"
      className="flex flex-col bg-[#181A20] text-[#DCE1EA] rounded-xl overflow-hidden min-h-[500px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#2A2E39]">
        <div
          className="flex items-center gap-1 p-1 bg-[#101216] rounded-lg"
          role="tablist"
          aria-label="Python panel view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'code'}
            onClick={() => onTabChange('code')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7EB6E8] ${
              activeTab === 'code'
                ? 'bg-[#2A2E39] text-white'
                : 'text-[#9BA3B5] hover:text-white'
            }`}
          >
            {PYTHON_FILENAME}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'console'}
            onClick={() => onTabChange('console')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7EB6E8] ${
              activeTab === 'console'
                ? 'bg-[#2A2E39] text-white'
                : 'text-[#9BA3B5] hover:text-white'
            }`}
          >
            Console
          </button>
        </div>

        {activeTab === 'code' ? (
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#DCE1EA] bg-[#252933] hover:bg-[#313643] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7EB6E8]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#9CD3A2]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onClearConsole}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#9BA3B5] hover:text-white hover:bg-[#252933] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7EB6E8]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {activeTab === 'code' ? (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-auto p-4 sm:p-5 max-h-[430px] lg:max-h-[470px]">
            <pre className="font-mono text-[12.5px] leading-[1.6] tabular-nums">
              <code>
                {lines.map((line, index) => (
                  <div key={index} className="flex">
                    <span
                      aria-hidden="true"
                      className="select-none w-7 pr-3 text-right text-[#545C6E] shrink-0"
                    >
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{highlightPythonLine(line, index)}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-[#2A2E39] bg-[#14161B] flex items-center justify-between gap-4 font-mono text-xs text-[#9BA3B5]">
            <span className="truncate">
              <span className="text-[#E8B85C]">$</span> python3 {PYTHON_FILENAME}
            </span>
            <span className="shrink-0 text-[#7C869B]">Stdlib only</span>
          </div>
        </div>
      ) : (
        <div
          id="console"
          className="flex flex-col flex-1 min-h-0 cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="flex-1 overflow-auto p-4 sm:p-5 max-h-[430px] lg:max-h-[470px] font-mono text-[12.5px] leading-[1.6] space-y-0.5">
            {consoleEntries.map((entry) => {
              const colorClass =
                entry.kind === 'prompt'
                  ? 'text-white'
                  : entry.kind === 'win'
                    ? 'text-[#9CD3A2]'
                    : entry.kind === 'lose'
                      ? 'text-[#F29B9B]'
                      : entry.kind === 'tie'
                        ? 'text-[#7EB6E8]'
                        : entry.kind === 'error'
                          ? 'text-[#E8B85C]'
                          : entry.kind === 'system'
                            ? 'text-[#9BA3B5]'
                            : 'text-[#DCE1EA]';
              return (
                <div key={entry.id} className={`whitespace-pre-wrap break-words ${colorClass}`}>
                  {entry.text}
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-4 sm:px-5 py-3 border-t border-[#2A2E39] bg-[#14161B]"
          >
            <label htmlFor="cli-input" className="font-mono text-xs text-[#E8B85C] whitespace-nowrap shrink-0">
              Your move:
            </label>
            <input
              id="cli-input"
              ref={inputRef}
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="rock, paper, scissors, score, or quit"
              autoComplete="off"
              className="flex-1 min-w-0 bg-transparent font-mono text-xs sm:text-[13px] text-white placeholder:text-[#5E677A] focus:outline-none"
            />
            <button
              type="submit"
              className="px-2.5 py-1 text-xs font-medium text-[#DCE1EA] bg-[#252933] hover:bg-[#313643] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7EB6E8]"
            >
              Run
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
