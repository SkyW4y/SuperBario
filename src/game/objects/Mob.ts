import { Sprite, type Graphics } from 'pixi.js';
import { Entity, overlaps } from './Entity';
import { PHYSICS } from '../core/Config';
import type { Solid } from '../world/Level';
import type { Player } from './Player';
import { assetManager } from '../core/systems/AssetManager';
import { MOB_ANIM } from './animation/AnimationConfig';
import { Animator } from './animation/Animator';

export class Mob extends Entity {
    private dir: 1 | -1 = 1;
    private dying = false;
    private solids: Solid[] = [];
    private patrolMin: number;
    private patrolMax: number;

    constructor(x: number, y: number, patrolMin: number, patrolMax: number) {
        super(x, y, 24, 24);
        this.patrolMin = patrolMin;
        this.patrolMax = patrolMax;
    }

    protected onSpawn(): void {
        const fallback = this.makeRect(0x8e44ad);
        this.container.addChild(fallback);
        this.syncView();
        void this.loadAnimator(fallback);
    }
    protected onDestroy(): void {
        this.animator?.destroy();
        this.animator = null;
    }

    private async loadAnimator(fallback: Graphics): Promise<void> {
        const sprite = new Sprite();
        const animator = await Animator.load(sprite, MOB_ANIM, (url) => assetManager.getTexture(url, false));
        if (!this.getAlive()) { // destroy() успел сработать во время await
            animator.destroy();
            return;
        }

        this.animator = animator;
        this.animator.play(MOB_ANIM.defaultClip);

        this.container.removeChild(fallback);
        this.container.addChild(sprite);
        // Якорь — низ-центр: зеркалирование scale.x не смещает спрайт,
        // физический origin сущности (top-left) не меняется.
        sprite.anchor.set(0.5, 1);
        sprite.width = MOB_ANIM.frameWidth;
        sprite.height = MOB_ANIM.frameHeight;
        sprite.position.set(this.width / 2, this.height);
    }

    /** Смерть: замереть и доиграть клип 'hurt' (Hit); уничтожение — по его завершении. */
    public die(): void {
        if (this.dying) return;
        this.dying = true;
        this.velocity.set(0, 0);
    }

    public setSolids(s: Solid[]): void { this.solids = s; }

    public update(dt: number): void {
        if (this.dying) { // смерть: без физики и коллизий, доигрываем клип
            this.animator?.play('hurt');
            this.animator?.update(dt);
            if (this.animator?.isFinished()) this.destroy();
            return;
        }

        this.velocity.x = PHYSICS.MOB_SPEED * this.dir;
        this.velocity.y = Math.min(this.velocity.y + PHYSICS.GRAVITY * dt, PHYSICS.MAX_FALL);

        this.position.x += this.velocity.x * dt;
        if (this.position.x <= this.patrolMin) { this.position.x = this.patrolMin; this.dir = 1; }
        if (this.position.x + this.width >= this.patrolMax) { this.position.x = this.patrolMax - this.width; this.dir = -1; }

        this.position.y += this.velocity.y * dt;
        for (const s of this.solids) {
            if (overlaps(this.bounds, s) && this.velocity.y > 0) {
                this.position.y = s.y - this.height;
                this.velocity.y = 0;
            }
        }

        this.animator?.play('patrol');
        this.animator?.setFacing(this.dir);
        this.animator?.update(dt);

        this.syncView();
    }

    public checkPlayer(player: Player): 'stomp' | 'hurt' | null {
        if (this.dying) return null; // умирающий моб безопасен
        if (!overlaps(this.bounds, player.bounds)) return null;
        const playerBottom = player.position.y + player.height;
        const fallingOnto = player.velocity.y > 0 && playerBottom - this.position.y < 14;
        return fallingOnto ? 'stomp' : 'hurt';
    }
}