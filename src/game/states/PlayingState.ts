import { GameState } from "../core/GameState";
import { assetManager } from "../core/systems/AssetManager";
import { inputManager } from "../core/systems/InputManager";

export class PlayingState extends GameState {
    
    public override async loadState() : Promise<void> {
        await assetManager.mock();
    }

    public override update(deltaTime: number): void {
        console.log(deltaTime);
        if (inputManager.isJustPressed('KeyF')) {console.log('F')}
    }

    public exitState(): void {
        //
    }
}