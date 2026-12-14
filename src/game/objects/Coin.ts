import { Sprite, Texture } from 'pixi.js';
import { Entity } from './Entity';
import { Animator } from './animation/Animator';
import { COIN_ANIM } from './animation/AnimationConfig';
import { assetManager } from '../core/systems/AssetManager';

export class Coin extends Entity {
    private anim: Animator | null = null;
    private sprite: Sprite;
    private baseY: number;
    private bobT = 0;

    constructor(x: number, y: number) {
        super(x, y, 16, 16);
        this.baseY = y;
        this.sprite = new Sprite(Texture.EMPTY);
    }

    protected onSpawn(): void {
        this.container.addChild(this.sprite);
        void Animator.load(this.sprite, COIN_ANIM, (u) => assetManager.getTexture(u, true))
            .then((a) => {
                // Монету могли собрать до конца загрузки
                if (!this.getAlive()) { a.destroy(); return; }
                this.anim = a;
                a.play('spin');
            });
        this.syncView();
    }

    protected onDestroy(): void {
        this.anim?.destroy();
        this.anim = null;
    }

    public update(dt: number): void {
        this.anim?.update(dt);
        this.bobT += dt;
        this.position.y = this.baseY + Math.sin(this.bobT * 4) * 2;
        this.syncView();
    }
}