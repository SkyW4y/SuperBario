export class AssetManager {
    // TODO: Продумать архитектуру
    public async mock() : Promise<void> {
        console.log('mock');
        await setInterval(() => {}, 1000);
    }
}

export const assetManager = new AssetManager();