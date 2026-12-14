import { Vec2 } from "./Vector2";

export interface EngineConfigType {
    ASSETS_PATH: string;
    FIRST_START_RESOLUTION: Vec2;
    RENDERER: string;
    BACKGROUND_COLOR: number;
}

export const EngineConfig : EngineConfigType = {
    ASSETS_PATH: "",
    FIRST_START_RESOLUTION: new Vec2(1280, 720),
    RENDERER: 'PIXIv8',
    BACKGROUND_COLOR: 0x5c94fc
}
export const PHYSICS = {
    GRAVITY: 1800,        // px/сек²
    JUMP_SPEED: 620,      // px/сек
    MOVE_SPEED: 220,
    MAX_FALL: 900,
    MOB_SPEED: 70,
    INVULN_STEPS: 90,     // 1.5 сек при 60 шагах/сек
};