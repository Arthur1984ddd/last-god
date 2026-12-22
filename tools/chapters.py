"""Compatibility command for the standalone HTML chapter builder (Node 18+)."""
from pathlib import Path
from subprocess import run

if __name__ == "__main__":
    run(["node", str(Path(__file__).with_name("editions.cjs"))], check=True)
