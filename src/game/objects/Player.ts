import { Entity, overlaps } from './Entity';
import { inputManager } from '../core/systems/InputManager';
import { PHYSICS } from '../core/Config';
import type { Solid } from '../world/Level';

export class Player extends Entity {
    public hp = 3;
    private onGround = false;
    private invulnSteps = 0;
    private solids: Solid[] = [];

    constructor(x: number, y: number) {
        super(x, y, 24, 32);
    }

    protected onSpawn(): void {
        this.container.addChild(this.makeRect(0xe74c3c));
        this.syncView();
    }

    protected onDestroy(): void {}

    public setSolids(solids: Solid[]): void { this.solids = solids; }

    public update(dt: number): void {
        let vx = 0;
        if (inputManager.isKeyDown('ArrowRight') || inputManager.isKeyDown('KeyD')) vx += PHYSICS.MOVE_SPEED;
        if (inputManager.isKeyDown('ArrowLeft')  || inputManager.isKeyDown('KeyA')) vx -= PHYSICS.MOVE_SPEED;
        this.velocity.x = vx;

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