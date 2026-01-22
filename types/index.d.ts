/**
 * A move object returned by the move() method.
 */
export interface Move {
    col: 'B' | 'W';
    sq: string;
    caps: number;
    board: (string | null)[];
    done?: boolean;
}

/**
 * The final score object returned by the score() method.
 */
export interface Score {
    B: number;
    W: number;
}

/**
 * High-performance Go (Baduk/Weiqi) logic engine.
 */
export class Go {
    sz: number;
    komi: number;
    board: (string | null)[];
    turn: 'B' | 'W';
    caps: { B: number; W: number };
    done: boolean;

    /**
     * @param sz Board size (default 19).
     * @param komi Compensation points for White (default 6.5).
     */
    constructor(sz?: number, komi?: number);

    /**
     * Resets the game state to the beginning.
     */
    clear(): this;

    /**
     * Executes a move at the specified coordinate.
     * @param sq Algebraic notation (e.g. 'e5') or 'pass'.
     * @returns Move object or null if the move is illegal.
     */
    move(sq: string): Move | null;

    /**
     * Returns the stone color at a given square.
     */
    get(sq: string): string | null;

    /**
     * Returns a formatted ASCII string of the current board.
     */
    ascii(): string;

    /**
     * Calculates the current score based on Area rules.
     */
    score(): Score;
}