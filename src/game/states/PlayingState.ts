import { Container } from "pixi.js";
import { Camera } from "../core/systems/Camera";
import { Player } from "../objects/Player";
import { Mob } from "../objects/Mob";
import { extractEntities, type LevelEntities } from "../world/LevelLoader";
import { TiledMap } from "pixi-tiledmap";
import { assetManager } from "../core/systems/AssetManager";
import { eventBus } from "../core/systems/EventBus";
import { overlaps } from "../objects/Entity";
import { GameState } from "../core/GameState";
import { PHYSICS } from "../core/Config";
import { Coin } from "../objects/Coin";

export class PlayingState extends GameState {
    private readonly stage: Container;
    private world = new Container();
    private camera!: Camera;
    private player!: Player;
    private mobs: Mob[] = [];
    private coins: Coin[] = []; 
    private entities!: LevelEntities;

    private mapContainer: TiledMap | null = null;
    private levelIndex = 0;
    private score = 0;

    private loading = false;        // защита от update во время await
    private pendingLevel: number | null = null;
    private readonly levelNames = ['level1', 'level2', 'level3'];
    

    constructor(stage: Container, startIndex = 0) {
        super();
        this.stage = stage;
        this.levelIndex = startIndex;
    }

    public async loadState(): Promise<void> {
        this.stage.addChild(this.world);
        this.camera = new Camera(this.world, 800, 600);
        this.player = new Player(0, 0);
        this.player.spawn(this.world);
        await this.loadLevel(this.levelIndex);
    }

    private async loadLevel(index: number): Promise<void> {
        this.loading = true;
        const name = this.levelNames[index];
        eventBus.emit('LEVEL_LOADING', { name });

        try {
            this.mobs.forEach(m => m.destroy());
            this.mobs = [];
            this.coins.forEach(c => c.destroy());
            this.coins = [];
            
            if (this.mapContainer) this.world.removeChild(this.mapContainer);

            const asset = await assetManager.loadMap(name);
            this.mapContainer = asset.container;
            this.world.addChildAt(this.mapContainer, 0); 

            this.entities = extractEntities(asset.mapData);
            this.camera.setWorldBounds(this.entities.worldWidth, this.entities.worldHeight);

            this.camera.setZoom(2, true);
            this.camera.follow(
                this.player.position.x + this.player.width / 2,
                this.player.position.y + this.player.height / 2,
                1
            ); 
            this.player.setSolids(this.entities.solids);
            this.player.respawn(this.entities.spawn.x, this.entities.spawn.y);

            for (const m of this.entities.mobs) {
                const mob = new Mob(m.x, m.y, m.min, m.max);
                mob.setSolids(this.entities.solids);
                mob.spawn(this.world);
                this.mobs.push(mob);
            }
            for (const c of this.entities.coins) {
                const coin = new Coin(c.x, c.y);
                coin.spawn(this.world);
                this.coins.push(coin);
            }

            eventBus.emit('LEVEL_CHANGED', { name, index: index + 1 });
            eventBus.emit('SCORE_CHANGED', { score: this.score });
            eventBus.emit('HP_CHANGED', { hp: this.player.hp });
        } finally {
            this.loading = false;
        }
    }

    public update(dt: number): void {
        if (this.loading) return;
        this.player.update(dt);
        this.camera.follow(
            this.player.position.x + this.player.width / 2,
            this.player.position.y + this.player.height / 2,
            dt
        );

        for (let i = this.mobs.length - 1; i >= 0; i--) {
            const mob = this.mobs[i];
            mob.update(dt);
            if (!mob.getAlive()) { // анимация смерти доиграла — убрать из списка
                this.mobs.splice(i, 1);
                continue;
            }
            
            const result = mob.checkPlayer(this.player);
            if (result === 'stomp') {
                this.player.velocity.y = -PHYSICS.JUMP_SPEED * 0.7;
                mob.die(); // проиграть анимацию смерти; destroy — по её завершении
                this.score += 100;
                eventBus.emit('SCORE_CHANGED', { score: this.score });
            } else if (result === 'hurt') {
                if (this.player.takeDamage(1)) {
                    eventBus.emit('HP_CHANGED', { hp: this.player.hp });
                    if (this.player.hp <= 0) {
                        eventBus.emit('GAME_OVER', { score: this.score });
                    }
                }
            }
        }

        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            coin.update(dt);
            if (overlaps(this.player.bounds, coin.bounds)) {
                coin.destroy();
                this.coins.splice(i, 1);
                this.score += 50;
                eventBus.emit('SCORE_CHANGED', { score: this.score });
            }
        }

        if (this.pendingLevel === null && overlaps(this.player.bounds, this.entities.goal)) {
            this.pendingLevel = this.levelIndex + 1;
        }

        if (this.pendingLevel !== null) {
            const next = this.pendingLevel;
            this.pendingLevel = null;
            if (next >= this.levelNames.length) {
                eventBus.emit('GAME_WON', { score: this.score });
            } else {
                this.levelIndex = next;
                void this.loadLevel(next);
            }
        }
    }

    public exitState(): void {
        this.mobs.forEach(m => m.destroy());
        this.coins.forEach(c => c.destroy());
        this.coins = [];
        this.player?.destroy();
        if (this.mapContainer) this.world.removeChild(this.mapContainer);
        this.world.destroy({ children: true });
    }
}