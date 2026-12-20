import random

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
    print("Type rock (r), paper (p), scissors (s), score, or quit.\n")

    while True:
        raw = input("Your move: ").strip().lower()

        if raw in ("quit", "q", "exit"):
            print(f"\nFinal score — You: {wins} | Computer: {losses} | Ties: {ties}")
            print("Thanks for playing!")
            break

        if raw == "score":
            print(f"Score — You: {wins} | Computer: {losses} | Ties: {ties}\n")
            continue

        player = ALIASES.get(raw, raw)
        if player not in CHOICES:
            print("Invalid choice. Try rock, paper, scissors, or quit.\n")
            continue

        computer = random.choice(CHOICES)
        outcome = get_result(player, computer)

        print(f"Computer chose: {computer}")
        if outcome == "win":
            wins += 1
            print(f"You win! {player.capitalize()} beats {computer}.\n")
        elif outcome == "lose":
            losses += 1
            print(f"You lose. {computer.capitalize()} beats {player}.\n")
        else:
            ties += 1
            print(f"It's a tie! Both chose {player}.\n")


if __name__ == "__main__":
    play()
