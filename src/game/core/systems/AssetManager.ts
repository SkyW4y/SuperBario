import { Assets, Texture } from "pixi.js";

export class AssetManager {
    public async mock() : Promise<void> {
        console.log('mock');
        await setInterval(() => {}, 1000);
    }

    private mock_tex = Texture.EMPTY; // Или кастомную, но эта побезопаснее)
    private textures = new Map<string, Texture>;
    
    public async getTexture(url : string, critical = false) : Promise<Texture> {
        if (this.textures.has(url)) {
            return this.textures.get(url) ?? this.mock_tex ;
        }
        else {
            try {
                const tex = await Assets.load<Texture>(url);
                this.textures.set(url, tex);
                return tex;
            } catch (err){
                if (critical) {
                    throw new Error(`Failed to load critical asset: ${url}`, {cause: err}); 
                }
                console.warn(`Texture from path: ${url} not found.`);
                // ДОП: можно сделать кэширование заглушки, подумаю 
                return this.mock_tex;
            }
            
        }

    }
}

export const assetManager = new AssetManager();