import { Container, Rectangle } from 'pixi.js';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

export class Camera {
    private target: Container;
    private viewport: Rectangle;
    private worldBounds: Rectangle;

    private zoom = 1;
    private targetZoom = 1;
    private minZoom = 1;
    private readonly maxZoom = 4;

    private camX = 0;
    private camY = 0;
    private snapped = false;

    // Мёртвая зона, экранные px
    private deadzoneW = 300;
    private deadzoneH = 300;

    constructor(target: Container, viewportWidth: number, viewportHeight: number) {
        this.target = target;
        this.viewport = new Rectangle(0, 0, viewportWidth, viewportHeight);
        this.worldBounds = new Rectangle(0, 0, viewportWidth, viewportHeight);
    }

    public setDeadzone(w: number, h: number): void {
        this.deadzoneW = w;
        this.deadzoneH = h;
    }

    public setWorldBounds(width: number, height: number): void {
        this.worldBounds.width = width;
        this.worldBounds.height = height;
        this.minZoom = Math.max(this.viewport.width / width, this.viewport.height / height);
        this.zoom = Math.max(this.zoom, this.minZoom);
        this.targetZoom = Math.max(this.targetZoom, this.minZoom);
        this.snapped = false;
    }

    public setZoom(z: number, instant = false): void {
        this.targetZoom = Math.min(this.maxZoom, Math.max(this.minZoom, z));
        if (instant) this.zoom = this.targetZoom;
    }

    public getZoom(): number { return this.zoom; }

    // Мгновенная центровка, без зоны. Для старта уровня / респавна.
    public snap(x: number, y: number): void {
        const z = this.zoom;
        const vw = this.viewport.width / z;
        const vh = this.viewport.height / z;
        this.camX = x - vw / 2;
        this.camY = y - vh / 2;
        this.clampToWorld(vw, vh);
        this.snapped = true;
        this.apply(z);
    }

    public follow(x: number, y: number, dt: number): void {
        if (this.zoom !== this.targetZoom) {
            const t = 1 - Math.exp(-12 * dt);
            this.zoom += (this.targetZoom - this.zoom) * t;
            if (Math.abs(this.targetZoom - this.zoom) < 0.001) this.zoom = this.targetZoom;
        }

        const z = this.zoom;
        const vw = this.viewport.width / z;
        const vh = this.viewport.height / z;

        if (!this.snapped) { this.snap(x, y); return; }

        // Зона в мировых единицах
        const dzW = this.deadzoneW / z;
        const dzH = this.deadzoneH / z;

        // Цель внутри зоны — камера стоит; вышла — доводится до края зоны
        this.camX = clamp(this.camX, x - (vw + dzW) / 2, x - (vw - dzW) / 2);
        this.camY = clamp(this.camY, y - (vh + dzH) / 2, y - (vh - dzH) / 2);

        this.clampToWorld(vw, vh);
        this.apply(z);
    }

    // Границы мира приоритетнее мёртвой зоны
    private clampToWorld(vw: number, vh: number): void {
        const maxX = this.worldBounds.width - vw;
        const maxY = this.worldBounds.height - vh;
        this.camX = maxX <= 0 ? maxX / 2 : clamp(this.camX, 0, maxX);
        this.camY = maxY <= 0 ? maxY / 2 : clamp(this.camY, 0, maxY);
    }

    private apply(z: number): void {
        this.target.scale.set(z);
        this.target.position.set(-this.camX * z, -this.camY * z);
    }

    public get viewRect(): Rectangle {
        return new Rectangle(this.camX, this.camY, this.viewport.width / this.zoom, this.viewport.height / this.zoom);
    }
}