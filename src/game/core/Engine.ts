// **************** SkyW4y ****************
// Ядро игры, инициализируется, запускает игровой цикл
// ****************************************

import { Renderer } from '../renderer/Renderer';
import { PlayingState } from '../states/PlayingState';
import { EngineConfig } from './Config';
import { GameState } from './GameState';
import { inputManager } from './systems/InputManager';


export class GameEngine {
    private renderer: Renderer;
    private canvas: HTMLCanvasElement;
  
    // Фиксированный шаг времени
    private readonly TIME_PER_FRAME = 1 / 60;
    private timeAccumulator = 0;
    private lastTime = 0;
    private states : GameState[] = [];
  
    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.renderer = new Renderer();
    }
  
    public async start(): Promise<void> {
        

        await this.renderer.init({
            canvas: this.canvas,
            width: EngineConfig.FIRST_START_RESOLUTION.x,
            height: EngineConfig.FIRST_START_RESOLUTION.y,
            backgroundColor: EngineConfig.BACKGROUND_COLOR,
        });
        
        
        inputManager.init();
        const newState = new PlayingState(); // Хотя логично let, но че сказать - js)
        
        await newState.loadState();
        await this.pushState(newState);
        
        this.renderer.ticker.autoStart = false;
        this.renderer.ticker.stop();
        
        this.lastTime = performance.now();
        this.renderer.ticker.add(this.fixedStepGameLoop, this);
        this.renderer.ticker.start();
        
        console.log('Engine started!');
    }

    private async pushState(state : GameState): Promise<void> {
        this.states.push(state);
    }
    private popState() : void {
        if (this.states.length !== 0) {
            this.states.at(-1)?.exitState();
            this.states.pop();
        }
    }
    private destroyStates() : void {
        if (this.states.length !== 0) {
            for(const state of this.states) {
                state.exitState();
            }
            this.states = [];
        }
    }

    private fixedStepGameLoop(): void {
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
        if(this.states.length === 0 || !this.states.at(-1)?.getAlive()) {
            console.log('состояние пустое')
            return;
        }
        this.states.at(-1)?.update(deltaTime);
        inputManager.clearBuffer();
    }
  
    public stop(): void {
        try {
            this.renderer.ticker.stop();
            this.destroyStates();
        }
        catch {
            console.error(Error); // Временная заглушка
        }
        finally {
            inputManager.destroy();
            this.renderer.ticker.remove(this.fixedStepGameLoop, this)
            this.renderer.destroy();
        }
    }
}