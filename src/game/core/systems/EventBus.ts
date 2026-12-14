// **************** SkyW4y ****************
// Типизированная шина событий.
// Мост между движком и React. Движок не знает о React.
// ****************************************

export interface GameEventMap {
    SCORE_CHANGED:  { score: number };
    HP_CHANGED:     { hp: number };
    COINS_CHANGED:  { collected: number; total: number };
    LEVEL_CHANGED:  { name: string; index: number };
    LEVEL_LOADING:  { name: string };
    GAME_OVER:      { score: number };
    LEVEL_COMPLETE: { level: number; score: number; coins: { collected: number; total: number }; hp: number };
}

export type EventName = keyof GameEventMap;
export type EventHandler<K extends EventName> = (payload: GameEventMap[K]) => void;

class EventBus {
    private listeners = new Map<EventName, Set<(p: any) => void>>();

    public on<K extends EventName>(type: K, handler: EventHandler<K>): () => void {
        let set = this.listeners.get(type);
        if (!set) {
            set = new Set();
            this.listeners.set(type, set);
        }
        set.add(handler as (p: any) => void);
        return () => this.off(type, handler);
    }

    public off<K extends EventName>(type: K, handler: EventHandler<K>): void {
        this.listeners.get(type)?.delete(handler as (p: any) => void);
    }

    public emit<K extends EventName>(type: K, payload: GameEventMap[K]): void {
        const set = this.listeners.get(type);
        if (!set || set.size === 0) return;


        for (const fn of set) {
            try {
                fn(payload);
            } catch (err) {
                console.error(`[EventBus] listener for "${String(type)}" threw:`, err);
            }
        }
    }

    public clear(): void {
        this.listeners.clear();
    }
}

export const eventBus = new EventBus();