import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { Vec2 } from '../core/Vector2';
import type { Animator } from './animation/Animator';

export abstract class Entity {
    public readonly position: Vec2;
    public readonly velocity: Vec2 = new Vec2();
    public width: number;
    public height: number;

    protected view: Container;
    protected animator: Animator | null = null;
    private alive = false;

    constructor(x: number, y: number, w: number, h: number) {
        this.position = new Vec2(x, y);
        this.width = w;
        this.height = h;
        this.view = new Container();
    }

    public spawn(parent: Container): void {
        if (this.alive) return;
        parent.addChild(this.view);
        this.alive = true;
        this.onSpawn();
    }

    public destroy(): void {
        if (!this.alive) return;
        this.alive = false;
        this.onDestroy();
        this.view.destroy({ children: true });
    }

    public getAlive(): boolean { return this.alive; }


    protected abstract onSpawn(): void;
    protected abstract onDestroy(): void;
    public abstract update(dt: number): void;

    protected syncView(): void {
        this.view.position.set(this.position.x, this.position.y);
    }

    public get bounds() {
        return { x: this.position.x, y: this.position.y, w: this.width, h: this.height };
    }

    protected makeRect(color: number): Graphics {
        return new Graphics().rect(0, 0, this.width, this.height).fill(color);
    }

    protected makeSprite(tex: Texture): Sprite {
        const s = new Sprite(tex);
        s.width = this.width;
        s.height = this.height;
        return s;
    }

    protected get container(): Container { return this.view; }
}

export function overlaps(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
): boolean {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
}