import { Sprite, type Graphics } from 'pixi.js';
import { Entity, overlaps } from './Entity';
import { inputManager } from '../core/systems/InputManager';
import { PHYSICS } from '../core/Config';
import type { Solid } from '../world/Level';
import { assetManager } from '../core/systems/AssetManager';
import { PLAYER_ANIM } from './animation/AnimationConfig';
import { Animator } from './animation/Animator';

export class Player extends Entity {
    public hp = 3;
    private onGround = false;
    private invulnSteps = 0;
    private facing: 1 | -1 = 1;
    private solids: Solid[] = [];

    constructor(x: number, y: number) {
        super(x, y, 24, 32);
    }

    protected onSpawn(): void {
        const fallback = this.makeRect(0xe74c3c);
        this.container.addChild(fallback);
        this.syncView();
        void this.loadAnimator(fallback);
    }

    protected onDestroy(): void {
        this.animator?.destroy();
        this.animator = null;
    }

    // Async-переход спавна: onSpawn синхронный, загрузка клипов — fire-and-forget
    // с защитой по alive (шаблон pendingLevel + loading, но на уровне сущности).
    // Каждый клип — свой PNG из PLAYER_ANIM.clips[*].textureUrl.
    private async loadAnimator(fallback: Graphics): Promise<void> {
        const sprite = new Sprite();
        const animator = await Animator.load(sprite, PLAYER_ANIM, (url) => assetManager.getTexture(url, false));
        if (!this.getAlive()) { // destroy() успел сработать во время await
            animator.destroy();
            return;
        }

        this.animator = animator;
        this.animator.play(PLAYER_ANIM.defaultClip); // сразу кадр 0

        this.container.removeChild(fallback); // симметрия к addChild в onSpawn
        this.container.addChild(sprite);
        // Якорь — низ-центр: зеркалирование scale.x не смещает спрайт,
        // физический origin сущности (top-left) не меняется.
        sprite.anchor.set(0.5, 1);
        sprite.width = PLAYER_ANIM.frameWidth;
        sprite.height = PLAYER_ANIM.frameHeight;
        sprite.position.set(this.width / 2, this.height);
    }

    public setSolids(solids: Solid[]): void { this.solids = solids; }

    public update(dt: number): void {
        let vx = 0;
        if (inputManager.isKeyDown('ArrowRight') || inputManager.isKeyDown('KeyD')) vx += PHYSICS.MOVE_SPEED;
        if (inputManager.isKeyDown('ArrowLeft')  || inputManager.isKeyDown('KeyA')) vx -= PHYSICS.MOVE_SPEED;
        this.velocity.x = vx;
        if (vx > 0) this.facing = 1;
        else if (vx < 0) this.facing = -1;

        if (this.onGround && inputManager.isJustPressed('Space')) {
            this.velocity.y = -PHYSICS.JUMP_SPEED;
            this.onGround = false;
        }

        this.velocity.y = Math.min(this.velocity.y + PHYSICS.GRAVITY * dt, PHYSICS.MAX_FALL);

        this.position.x += this.velocity.x * dt;
        this.resolveX();

        this.position.y += this.velocity.y * dt;
        this.resolveY();

        if (this.invulnSteps > 0) {
            this.invulnSteps--;
            this.container.visible = (this.invulnSteps % 8) < 4;
            if (this.invulnSteps === 0) this.container.visible = true;
        }

        // Выбор клипа по состоянию (после физики). Ось Y вниз: vy<0 — прыжок вверх.
        const clip = this.invulnSteps > 0
            ? 'hurt'
            : !this.onGround
                ? (this.velocity.y < 0 ? 'jump' : 'fall')
                : (this.velocity.x !== 0 ? 'run' : 'idle');
        this.animator?.setFacing(this.facing);
        this.animator?.play(clip);
        this.animator?.update(dt);

        this.syncView();
    }

    private resolveX(): void {
        for (const s of this.solids) {
            if (!overlaps(this.bounds, s)) continue;
            if (this.velocity.x > 0) this.position.x = s.x - this.width;
            else if (this.velocity.x < 0) this.position.x = s.x + s.w;
            this.velocity.x = 0;
        }
    }

    private resolveY(): void {
        this.onGround = false;
        for (const s of this.solids) {
            if (!overlaps(this.bounds, s)) continue;
            if (this.velocity.y > 0) {
                this.position.y = s.y - this.height;
                this.velocity.y = 0;
                this.onGround = true;
            } else if (this.velocity.y < 0) {
                this.position.y = s.y + s.h;
                this.velocity.y = 0;
            }
        }
    }

    public takeDamage(amount: number): boolean {
        if (this.invulnSteps > 0) return false;
        this.hp -= amount;
        this.invulnSteps = PHYSICS.INVULN_STEPS;
        return true;
    }

    public respawn(x: number, y: number): void {
        this.position.set(x, y);
        this.velocity.set(0, 0);
        this.onGround = false;
        this.invulnSteps = PHYSICS.INVULN_STEPS;
        this.syncView();
    }

    public isOnGround(): boolean { return this.onGround; }
}