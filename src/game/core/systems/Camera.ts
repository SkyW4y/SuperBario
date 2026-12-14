import { Container, Rectangle } from 'pixi.js';

export class Camera {
    private target: Container;
    private viewport: Rectangle;
    private worldBounds: Rectangle;

    private zoom = 1;
    private targetZoom = 1;
    private minZoom = 1;
    private readonly maxZoom = 4;

    constructor(target: Container, viewportWidth: number, viewportHeight: number) {
        this.target = target;
        this.viewport = new Rectangle(0, 0, viewportWidth, viewportHeight);
        this.worldBounds = new Rectangle(0, 0, viewportWidth, viewportHeight);
    }

    public setWorldBounds(width: number, height: number): void {
        this.worldBounds.width = width;
        this.worldBounds.height = height;
        // нельзя отдалиться так, чтобы мир перестал покрывать экран
        this.minZoom = Math.max(this.viewport.width / width, this.viewport.height / height);
        this.zoom = Math.max(this.zoom, this.minZoom);
        this.targetZoom = Math.max(this.targetZoom, this.minZoom);
    }

    public setZoom(z: number, instant = false): void {
        this.targetZoom = Math.min(this.maxZoom, Math.max(this.minZoom, z));
        if (instant) this.zoom = this.targetZoom;
    }

    public getZoom(): number { return this.zoom; }

    public follow(x: number, y: number, dt: number): void {
        if (this.zoom !== this.targetZoom) {
            const t = 1 - Math.exp(-12 * dt);
            this.zoom += (this.targetZoom - this.zoom) * t;
            if (Math.abs(this.targetZoom - this.zoom) < 0.001) this.zoom = this.targetZoom;
        }

        const z = this.zoom;
        const visibleW = this.viewport.width / z;
        const visibleH = this.viewport.height / z;

        let camX = x - visibleW / 2;
        let camY = y - visibleH / 2;

        const maxX = this.worldBounds.width - visibleW;
        const maxY = this.worldBounds.height - visibleH;
        camX = maxX <= 0 ? maxX / 2 : Math.max(0, Math.min(camX, maxX));
        camY = maxY <= 0 ? maxY / 2 : Math.max(0, Math.min(camY, maxY));

        this.target.scale.set(z);
        this.target.position.set(-camX * z, -camY * z);
    }

    /** Для culling. В мировых координатах. */
    public get viewRect(): Rectangle {
        return new Rectangle(
            -this.target.position.x / this.zoom,
            -this.target.position.y / this.zoom,
            this.viewport.width / this.zoom,
            this.viewport.height / this.zoom
        );
    }
}