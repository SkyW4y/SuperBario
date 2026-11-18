import { GameState } from "../core/GameState";
import { assetManager } from "../core/systems/AssetManager";

export class PlayingState extends GameState {
    
    public override async loadState() : Promise<void> {
        await assetManager.mock();
    }

    public override update(deltaTime: number): void {
        console.log(deltaTime);
    }

    public exitState(): void {
        //
    }
}