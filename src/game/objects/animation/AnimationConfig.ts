// **************** SkyW4y ****************
// Чистые данные покадровой анимации.+
// Два расклада:
// 1) Общий лист: все клипы в config.textureUrl, ряд = состояние, колонка = кадр.
// 2) Отдельный PNG на клип: clip.textureUrl указывает на ОДИН ряд кадров (y = 0).
// ****************************************

export interface AnimationClip {
    row: number;
    frames: number;
    fps: number;
    loop: boolean;
    textureUrl?: string;
}

export interface AnimationConfig {
    textureUrl: string;
    frameWidth: number;
    frameHeight: number;
    clips: Record<string, AnimationClip>;
    defaultClip: string;
}

export const PLAYER_ANIM: AnimationConfig = {
    textureUrl: '/assets/player-sheet.png',
    frameWidth: 32,
    frameHeight: 32,
    defaultClip: 'idle',
    clips: {
        idle:       { row: 0, frames: 11, fps: 8,  loop: true,  textureUrl: '/assets/player/Idle(32x32).png' },
        run:        { row: 1, frames: 12, fps: 16, loop: true,  textureUrl: '/assets/player/Run(32x32).png' },
        jump:       { row: 2, frames: 1,  fps: 1,  loop: false, textureUrl: '/assets/player/Jump(32x32).png' },
        fall:       { row: 3, frames: 1,  fps: 1,  loop: false, textureUrl: '/assets/player/Fall(32x32).png' },
        doubleJump: { row: 4, frames: 6,  fps: 12, loop: false, textureUrl: '/assets/player/DoubleJump(32x32).png' },
        wallJump:   { row: 5, frames: 5,  fps: 10, loop: false, textureUrl: '/assets/player/WallJump(32x32).png' },
        hurt:       { row: 6, frames: 7,  fps: 10, loop: false, textureUrl: '/assets/player/Hit(32x32).png' },
    },
};


export const MOB_ANIM: AnimationConfig = {
    textureUrl: '/assets/Enemies/Slime/Idle-Run (44x30).png',
    frameWidth: 44,
    frameHeight: 30,
    defaultClip: 'patrol',
    clips: {
        patrol: { row: 0, frames: 10, fps: 6, loop: true, textureUrl: '/assets/Enemies/Slime/Idle-Run (44x30).png' },
        hurt:   { row: 1, frames: 5, fps: 12, loop: false, textureUrl: '/assets/Enemies/Slime/Hit (44x30).png' }, // Hit — анимация смерти
    },
};

export const COIN_ANIM: AnimationConfig = {
    textureUrl: '/assets/resources/coin.png',
    frameWidth: 16,
    frameHeight: 16,
    defaultClip: 'spin',
    clips: {
        spin: { row: 0, frames: 16, fps: 12, loop: true },
    },
};
