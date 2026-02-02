export class Difficulty {
  constructor(level) {
    this.level = level;
  }

  static allowed() {
    return ["Easy", "Moderate", "Challenging"];
  }

  static from(value) {
    const level = value?.toString?.() ?? value;
    if (!Difficulty.allowed().includes(level)) {
      throw new Error("Invalid difficulty");
    }
    return new Difficulty(level);
  }

  toString() {
    return this.level;
  }
}
