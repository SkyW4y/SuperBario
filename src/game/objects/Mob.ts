import { Entity, overlaps } from './Entity';
import { PHYSICS } from '../core/Config';
import type { Solid } from '../world/Level';
import type { Player } from './Player';

export class Mob extends Entity {
    private dir = 1;
    private solids: Solid[] = [];
    private patrolMin: number;
    private patrolMax: number;

    constructor(x: number, y: number, patrolMin: number, patrolMax: number) {
        super(x, y, 24, 24);
        this.patrolMin = patrolMin;
        this.patrolMax = patrolMax;
    }

    protected onSpawn(): void {
        this.container.addChild(this.makeRect(0x8e44ad));
        this.syncView();
    }
    protected onDestroy(): void {}

    public setSolids(s: Solid[]): void { this.solids = s; }

    public update(dt: number): void {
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
        this.syncView();
    }

    public checkPlayer(player: Player): 'stomp' | 'hurt' | null {
        if (!overlaps(this.bounds, player.bounds)) return null;
        const playerBottom = player.position.y + player.height;
        const fallingOnto = player.velocity.y > 0 && playerBottom - this.position.y < 14;
        return fallingOnto ? 'stomp' : 'hurt';
    }
}