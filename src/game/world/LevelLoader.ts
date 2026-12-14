import { findLayer, getProperty } from 'pixi-tiledmap';

type MapData = Parameters<typeof findLayer>[0];

export interface Solid { x: number; y: number; w: number; h: number; }
export interface MobSpawn { x: number; y: number; min: number; max: number; }

export interface LevelEntities {
    solids: Solid[];
    mobs: MobSpawn[];
    coins: { x: number; y: number }[];
    spawn: { x: number; y: number };
    goal: Solid;
    worldWidth: number;
    worldHeight: number;
}

export function extractEntities(data: MapData): LevelEntities {
    const solids: Solid[] = [];
    const mobs: MobSpawn[] = [];
    const coins: { x: number; y: number }[] = [];
    let spawn = { x: 32, y: 32 };
    let goal: Solid = { x: 0, y: 0, w: 32, h: 64 };

    const collision = findLayer(data, 'collision');
    if (collision && collision.type === 'objectgroup') {
        for (const o of collision.objects) {
            if (o.width > 0 && o.height > 0) {
                solids.push({ x: o.x, y: o.y, w: o.width, h: o.height });
            }
        }
    }

    const entities = findLayer(data, 'entities');
    if (entities && entities.type === 'objectgroup') {
        for (const o of entities.objects) {
            const kind = o.type || getProperty(o, 'type', 'string') || o.name;

            switch (kind) {
                case 'spawn':
                    spawn = { x: o.x, y: o.y };
                    break;
                case 'mob':
                    mobs.push({
                        x: o.x,
                        y: o.y,
                        min: getProperty(o, 'patrolMin', 'int') ?? o.x - 96,
                        max: getProperty(o, 'patrolMax', 'int') ?? o.x + 96,
                    });
                    break;
                case 'coin':
                    coins.push({ x: o.x, y: o.y });
                    break;
                case 'goal':
                    goal = { x: o.x, y: o.y, w: o.width || 32, h: o.height || 64 };
                    break;
            }
        }
    }

    return {
        solids, mobs, coins, spawn, goal,
        worldWidth: (data as any).width * (data as any).tilewidth,
        worldHeight: (data as any).height * (data as any).tileheight,
    };
}