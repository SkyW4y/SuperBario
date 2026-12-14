import { Assets, Texture, extensions } from 'pixi.js';
import { tiledMapLoader, type TiledMap, type TiledMapAsset } from 'pixi-tiledmap';

extensions.add(tiledMapLoader);

class AssetManager {
    private maps = new Map<string, TiledMapAsset>();
    private mapLoading = new Map<string, Promise<TiledMapAsset>>();
    private textures = new Map<string, Texture>();
    private readonly fallback = Texture.EMPTY;

    public async loadMap(name: string): Promise<TiledMapAsset> {
        const cached = this.maps.get(name);
        if (cached) return cached;

        const inflight = this.mapLoading.get(name);
        if (inflight) return inflight;

        const url = `/assets/levels/${name}.tmj`;
        const promise = Assets.load<TiledMapAsset>(url)
            .then(asset => {
                this.maps.set(name, asset);
                this.mapLoading.delete(name);
                return asset;
            })
            .catch(err => {
                this.mapLoading.delete(name);
                throw new Error(`Failed to load map "${name}"`, { cause: err });
            });

        this.mapLoading.set(name, promise);
        return promise;
    }

    public getMap(name: string): TiledMap {
        const asset = this.maps.get(name);
        if (!asset) throw new Error(`Map "${name}" not loaded`);
        return asset.container;
    }

    public async getTexture(url: string, critical = false): Promise<Texture> {
        const cached = this.textures.get(url);
        if (cached) return cached;

        try {
            const tex = await Assets.load<Texture>(url);
            tex.source.scaleMode = 'nearest';
            this.textures.set(url, tex);
            return tex;
        } catch (err) {
            if (critical) throw new Error(`Failed to load critical asset: ${url}`, { cause: err });
            console.warn(`[AssetManager] texture not found: ${url}`);
            return this.fallback;
        }
    }

    public clear(): void {
        this.maps.clear();
        this.mapLoading.clear();
        this.textures.clear();
    }
}

export const assetManager = new AssetManager();