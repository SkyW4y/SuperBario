// **************** SkyW4y ****************
// Контейнер для рассчета 2д пространства,
// С математическими оператора(для удобства разработки и ухода от хардкодинга)
// ****************************************

export class Vec2 {
    public x = 0;
    public y = 0;

    // Базовые математические операции
    constructor (x : number, y : number) {
        this.x = x;
        this.y = y;
    }

    public add(vec: Vec2) : Vec2 {
        this.x += vec.x;
        this.y += vec.y;
        return this;
    }

    public sub(vec: Vec2) : Vec2 {
        this.x -= vec.x;
        this.y -= vec.y;
        return this;
    }

    public multiply(scalar : number) : Vec2 {
        this.x *= scalar;
        this.y *= scalar;
        return this;
    }
    
    public div(scalar : number) : Vec2 {
        this.x /= scalar;
        this.y /= scalar;
        return this;
    }

    // ==== Продвинутые математические операции ====
    // TODO: Добавлять по мере надобности

}