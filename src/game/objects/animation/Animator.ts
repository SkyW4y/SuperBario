// **************** SkyW4y ****************
// Runtime покадровой анимации: один экземпляр на сущность (композиция со Sprite).
// Нарезка кадров выполняется ОДИН раз при создании (на LOAD, не в update).
// Расклады: общий лист (row = состояние) или отдельный PNG-ряд на клип.
// Все Texture клипа шарят ОДИН source; клип без текстуры — placeholder-полоса.
// Владение: текстуры принадлежат AssetManager — Animator снимает только ссылки
// и НИКОГДА не уничтожает base-texture/source. update() без аллокаций
// ****************************************

import { CanvasSource, Rectangle, Sprite, Texture } from 'pixi.js';
import type { AnimationClip, AnimationConfig } from './AnimationConfig';

const PLACEHOLDER_PALETTE: readonly number[] = [
    0x3498db, 0xe67e22, 0x2ecc71, 0xe74c3c, 0x9b59b6, 0x1abc9c, 0xf1c40f,
];

export class Animator {
    private readonly sprite: Sprite;
    private readonly config: AnimationConfig;
    private readonly framesByClip = new Map<string, Texture[]>();

    private clipName: string | null = null;
    private clipFrames: readonly Texture[] = [];
    private clipLoop = false;
    private frameDuration = 0;
    private frameIndex = 0;
    private accumulator = 0;
    private facing: 1 | -1 = 1;  // 1 = вправо (кадры как в листе), -1 = зеркально
    private destroyed = false;

    /**
     * @param baseTextures базовые текстуры по имени клипа (например, из AssetManager).
     * Клип без валидной текстуры получает placeholder-полосу.
     */
    constructor(sprite: Sprite, baseTextures: Map<string, Texture>, config: AnimationConfig) {
        this.sprite = sprite;
        this.config = config;
        for (const [name, clip] of Object.entries(config.clips)) {
            const base = baseTextures.get(name);
            this.framesByClip.set(
                name,
                base !== undefined && Animator.canSlice(base, config, clip)
                    ? Animator.sliceFrames(base, config, clip)
                    : [Animator.createPlaceholderStrip(config, clip)],
            );
        }
    }

    public static async load(
        sprite: Sprite,
        config: AnimationConfig,
        getTexture: (url: string) => Promise<Texture>,
    ): Promise<Animator> {
        const baseTextures = new Map<string, Texture>();
        const byUrl = new Map<string, Texture>();
        for (const [name, clip] of Object.entries(config.clips)) {
            const url = clip.textureUrl ?? config.textureUrl;
            let tex = byUrl.get(url);
            if (tex === undefined) {
                try {
                    tex = await getTexture(url);
                } catch {
                    tex = Texture.EMPTY;
                }
                byUrl.set(url, tex);
            }
            if (tex !== Texture.EMPTY) baseTextures.set(name, tex);
        }
        return new Animator(sprite, baseTextures, config);
    }

    public play(name: string): void {
        if (this.destroyed || this.clipName === name) return;
        const frames = this.framesByClip.get(name);
        const clip = this.config.clips[name];
        if (!frames || frames.length === 0 || !clip) return;
        this.clipName = name;
        this.clipFrames = frames;
        this.clipLoop = clip.loop;
        this.frameDuration = clip.fps > 0 ? 1 / clip.fps : 0;
        this.frameIndex = 0;
        this.accumulator = 0;
        this.sprite.texture = frames[0];
    }

    public update(dt: number): void {
        if (this.destroyed || this.clipName === null || this.frameDuration <= 0) return;
        this.accumulator += dt;
        const last = this.clipFrames.length - 1;
        while (this.accumulator >= this.frameDuration) {
            this.accumulator -= this.frameDuration;
            if (this.frameIndex < last) {
                this.frameIndex++;
            } else if (this.clipLoop) {
                this.frameIndex = 0;
            } else {
                this.accumulator = 0; // не-loop: стоп на последнем кадре
                return;
            }
            this.sprite.texture = this.clipFrames[this.frameIndex];
        }
    }

    
    /** Направление взгляда: 1 = вправо (кадры как в листе), -1 = зеркально. */
    public setFacing(facing: 1 | -1): void {
        if (this.destroyed || this.facing === facing) return;
        this.facing = facing;
        this.sprite.scale.x = facing * Math.abs(this.sprite.scale.x);
    }

    /** Не-loop клип дошёл до последнего кадра (для анимаций смерти и т.п.). */
    public isFinished(): boolean {
        if (this.destroyed || this.clipName === null || this.clipLoop) return false;
        return this.frameIndex >= this.clipFrames.length - 1;
    }

    public destroy(): void {
        if (this.destroyed) return;
        this.destroyed = true;
        this.sprite.texture = Texture.EMPTY;
        this.framesByClip.clear();
        this.clipName = null;
        this.clipFrames = [];
    }

    private static sliceFrames(base: Texture, config: AnimationConfig, clip: AnimationClip): Texture[] {
        const y = Animator.clipY(config, clip);
        const frames: Texture[] = [];
        for (let col = 0; col < clip.frames; col++) {
            frames.push(new Texture({
                source: base.source,
                frame: new Rectangle(
                    col * config.frameWidth,
                    y,
                    config.frameWidth,
                    config.frameHeight,
                ),
            }));
        }
        return frames;
    }

    
    private static clipY(config: AnimationConfig, clip: AnimationClip): number {
        return clip.textureUrl === undefined ? clip.row * config.frameHeight : 0;
    }

    private static canSlice(tex: Texture, config: AnimationConfig, clip: AnimationClip): boolean {
        const height = clip.textureUrl === undefined
            ? (clip.row + 1) * config.frameHeight
            : config.frameHeight;
        return tex.source.width >= clip.frames * config.frameWidth &&
               tex.source.height >= height;
    }

    private static createPlaceholderStrip(config: AnimationConfig, clip: AnimationClip): Texture {
        const canvas = document.createElement('canvas');
        canvas.width = clip.frames * config.frameWidth;
        canvas.height = config.frameHeight;
        const ctx = canvas.getContext('2d');
        if (ctx === null) throw new Error('Animator placeholder: 2D context unavailable');

        const color = `#${PLACEHOLDER_PALETTE[clip.row % PLACEHOLDER_PALETTE.length].toString(16).padStart(6, '0')}`;
        for (let col = 0; col < clip.frames; col++) {
            const x = col * config.frameWidth;
            ctx.fillStyle = color;
            ctx.fillRect(x, 0, config.frameWidth, config.frameHeight);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; // верхняя линия сетки
            ctx.fillRect(x, 0, config.frameWidth, 1);
            ctx.fillStyle = '#ffffff';            // маркер прогресса кадра
            ctx.fillRect(
                x + 1,
                config.frameHeight - 3,
                Math.max(1, (config.frameWidth - 2) * ((col + 1) / clip.frames)),
                2,
            );
        }

        const source = new CanvasSource({ resource: canvas, scaleMode: 'nearest' });
        return new Texture({ source });
    }
}
