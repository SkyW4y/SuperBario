import { Vec2 } from "./Vector2";

export interface EngineConfigType {
    ASSETS_PATH: string;
    FIRST_START_RESOLUTION: Vec2;
    RENDERER: string;
    BACKGROUND_COLOR: number;
}

export const EngineConfig : EngineConfigType = {
    ASSETS_PATH: "",
    FIRST_START_RESOLUTION: new Vec2(800, 600),
    RENDERER: 'PIXIv8',
    BACKGROUND_COLOR: 0x5c94fc
}