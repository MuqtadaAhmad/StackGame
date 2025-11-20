export interface BlockItem {
    id: string; // Unique ID for Framer Motion layoutId
    value: number;
}

export enum GameState {
    PLAYING,
    WON
}

export interface LevelConfig {
    level: number;
    target: number[];
    startHand: number[];
}