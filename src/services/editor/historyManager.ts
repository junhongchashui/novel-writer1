const MAX_HISTORY = 50;

export class HistoryManager {
  private states: string[] = [];
  private currentIndex: number = -1;

  push(state: string): void {
    if (this.currentIndex < this.states.length - 1) {
      this.states = this.states.slice(0, this.currentIndex + 1);
    }

    this.states.push(state);

    if (this.states.length > MAX_HISTORY) {
      this.states.shift();
    } else {
      this.currentIndex = this.currentIndex + 1;
    }

    this.currentIndex = this.states.length - 1;
  }

  undo(): string | null {
    if (!this.canUndo()) {
      return null;
    }

    this.currentIndex = this.currentIndex - 1;
    return this.states[this.currentIndex];
  }

  redo(): string | null {
    if (!this.canRedo()) {
      return null;
    }

    this.currentIndex = this.currentIndex + 1;
    return this.states[this.currentIndex];
  }

  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.states.length - 1;
  }

  reset(): void {
    this.states = [];
    this.currentIndex = -1;
  }

  getHistoryCount(): number {
    return this.states.length;
  }
}
