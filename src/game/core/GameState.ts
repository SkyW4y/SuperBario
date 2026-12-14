export abstract class GameState {
    // TODO: доедалать гуард
    private isAlive = true;

    public abstract loadState() : Promise<void>;
    public abstract update(deltaTime : number) : void;
    public abstract exitState() : void;
    
    public getAlive() : boolean {
        return this.isAlive;
    }
    
    public setAlive(alive: boolean): void {
        this.isAlive = alive;
    }
}