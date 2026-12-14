import { Container, Graphics } from 'pixi.js';

export interface Solid { x: number; y: number; w: number; h: number; }
export interface MobSpawn { x: number; y: number; min: number; max: number; }
export interface LevelData {
    solids: Solid[];
    mobs: MobSpawn[];
    coins: { x: number; y: number }[];
    spawn: { x: number; y: number };
    goal: Solid;
    width: number;
    height: number;
}

const T = 32; // размер тайла


export function parseLevel(rows: string[]): LevelData {
    const solids: Solid[] = [];
    const mobs: MobSpawn[] = [];
    const coins: { x: number; y: number }[] = [];
    let spawn = { x: T, y: T };
    let goal: Solid = { x: 0, y: 0, w: T, h: T * 3 };

    rows.forEach((row, ry) => {
        [...row].forEach((ch, rx) => {
            const x = rx * T, y = ry * T;
            switch (ch) {
                case '#': solids.push({ x, y, w: T, h: T }); break;
                case 'P': spawn = { x, y }; break;
                case 'M': mobs.push({ x, y, min: Math.max(0, x - T * 3), max: x + T * 4 }); break;
                case 'C': coins.push({ x: x + 8, y: y + 8 }); break;
                case 'G': goal = { x, y, w: T, h: T * 3 }; break;
            }
        });
    });

    return { solids, mobs, coins, spawn, goal, width: rows[0].length * T, height: rows.length * T };
}

export function buildLevelView(data: LevelData): Container {
    const c = new Container();
    const tiles = new Graphics();
    for (const s of data.solids) tiles.rect(s.x, s.y, s.w, s.h);
    tiles.fill(0x2ecc71);
    c.addChild(tiles);

    const flag = new Graphics().rect(data.goal.x, data.goal.y, data.goal.w, data.goal.h).fill(0xf39c12);
    c.addChild(flag);
    return c;
}