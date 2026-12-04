import { Sprite, type Texture } from "pixi.js";
import { Vec2 } from "../core/Vector2";

export abstract class Entity {
    protected isAlive : boolean;
    protected position : Vec2; // world_pos
    protected velocity = new Vec2(0, 0);
    protected sprite : Sprite;    
    
    constructor(live : boolean, pos : Vec2, sprite_texture : Texture ) {
        this.isAlive = live;
        this.position = pos;
        this.sprite = new Sprite(sprite_texture);
    }

    public abstract update(deltaTime: number) : void;   
    
    public getIsAlive() : boolean {
        return this.isAlive;
    }

    public getPosition() : Vec2 {
        return this.position;
    }   
}