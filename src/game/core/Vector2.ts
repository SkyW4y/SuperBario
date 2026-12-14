export class Vec2 {
    public x = 0;
    public y = 0;

    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    public set(x: number, y: number): Vec2 {
        this.x = x;
        this.y = y;
        return this;
    }

    public copy(v: Vec2): Vec2 {
        this.x = v.x;
        this.y = v.y;
        return this;
    }

    public add(v: Vec2): Vec2 { this.x += v.x; this.y += v.y; return this; }
    public sub(v: Vec2): Vec2 { this.x -= v.x; this.y -= v.y; return this; }
    public multiply(s: number): Vec2 { this.x *= s; this.y *= s; return this; }

    public div(s: number): Vec2 {
        if (s === 0) return this;
        this.y /= s;
        return this;
    }

    /** Не вызывать в update(). */
    public clone(): Vec2 { return new Vec2(this.x, this.y); }
}