// **************** SkyW4y ****************
// Ядро игры, инициализируется, запускает игровой цикл
// ****************************************

import { Renderer } from '../renderer/Renderer';
import { PlayingState } from '../states/PlayingState';
import { EngineConfig } from './Config';
import { inputManager } from './systems/InputManager';


export class GameEngine {
    private renderer: Renderer;
    private canvas: HTMLCanvasElement;
  
    // Фиксированный шаг времени
    private readonly TIME_PER_FRAME = 1 / 60;
    private timeAccumulator = 0;
    private lastTime = 0;
    private currentState: PlayingState | null = null;
  
    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.renderer = new Renderer();
    }
  
    public async start(levelIndex = 0): Promise<void> {
        await this.renderer.init({
            canvas: this.canvas,
            width: EngineConfig.FIRST_START_RESOLUTION.x,
            height: EngineConfig.FIRST_START_RESOLUTION.y,
            backgroundColor: EngineConfig.BACKGROUND_COLOR,
        });
        
        inputManager.init();
        this.currentState = new PlayingState(this.renderer.stage, levelIndex);
        
        if (this.currentState) {
            await this.currentState.loadState();
        }
        
        this.renderer.ticker.autoStart = false;
        this.renderer.ticker.stop();
        
        this.lastTime = performance.now();
        this.renderer.ticker.add(this.fixedStepGameLoop, this);
        this.renderer.ticker.start();
        
        console.log('Engine started!');
    }

    private fixedStepGameLoop = (): void => {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        this.timeAccumulator += deltaTime;
        
        if (this.timeAccumulator > 0.25) {
            this.timeAccumulator = 0.25;
        }
        
        while (this.timeAccumulator >= this.TIME_PER_FRAME) {
            this.update(this.TIME_PER_FRAME);
            this.timeAccumulator -= this.TIME_PER_FRAME;
        }
    }
  
    private update(deltaTime: number): void {    
        if (!this.currentState) {
            console.log('состояние пустое')
            return;
        }
        this.currentState.update(deltaTime);
        inputManager.clearBuffer();
    }
  
    public stop(): void {
        try {
            this.renderer.ticker.stop();
            if (this.currentState) {
                this.currentState.exitState();
            }
        }
        catch (error) {
            console.error(error); // Временная заглушка
        }
        finally {
            inputManager.destroy();
            this.renderer.ticker.remove(this.fixedStepGameLoop, this);
            this.renderer.destroy();
        }
    }
}