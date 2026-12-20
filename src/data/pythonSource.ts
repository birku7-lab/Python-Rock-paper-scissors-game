export type Move = 'rock' | 'paper' | 'scissors';
export type Outcome = 'win' | 'lose' | 'tie';

export const MOVES: Move[] = ['rock', 'paper', 'scissors'];

export const ALIASES: Record<string, Move> = {
  r: 'rock',
  p: 'paper',
  s: 'scissors',
};

export const BEATS: Record<Move, Move> = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
};

export const MOVE_ACTION: Record<Move, string> = {
  rock: 'crushes',
  paper: 'covers',
  scissors: 'cuts',
};

export const PYTHON_FILENAME = 'rock_paper_scissors.py';

export const PYTHON_SOURCE = `import random

CHOICES = ("rock", "paper", "scissors")
ALIASES = {"r": "rock", "p": "paper", "s": "scissors"}
BEATS = {
    "rock": "scissors",
    "paper": "rock",
    "scissors": "paper",
}


def get_result(player: str, computer: str) -> str:
    if player == computer:
        return "tie"
    return "win" if BEATS[player] == computer else "lose"


def play() -> None:
    wins = losses = ties = 0
    print("Rock, Paper, Scissors!")
    print("Type rock (r), paper (p), scissors (s), score, or quit.\\n")

    while True:
        raw = input("Your move: ").strip().lower()

        if raw in ("quit", "q", "exit"):
            print(f"\\nFinal score — You: {wins} | Computer: {losses} | Ties: {ties}")
            print("Thanks for playing!")
            break

        if raw == "score":
            print(f"Score — You: {wins} | Computer: {losses} | Ties: {ties}\\n")
            continue

        player = ALIASES.get(raw, raw)
        if player not in CHOICES:
            print("Invalid choice. Try rock, paper, scissors, or quit.\\n")
            continue

        computer = random.choice(CHOICES)
        outcome = get_result(player, computer)

        print(f"Computer chose: {computer}")
        if outcome == "win":
            wins += 1
            print(f"You win! {player.capitalize()} beats {computer}.\\n")
        elif outcome == "lose":
            losses += 1
            print(f"You lose. {computer.capitalize()} beats {player}.\\n")
        else:
            ties += 1
            print(f"It's a tie! Both chose {player}.\\n")


if __name__ == "__main__":
    play()
`;

export function getRoundResult(player: Move, computer: Move): Outcome {
  if (player === computer) return 'tie';
  return BEATS[player] === computer ? 'win' : 'lose';
}

export function getRandomMove(): Move {
  return MOVES[Math.floor(Math.random() * MOVES.length)];
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
