# SuperBario

Платформер на React + TypeScript + PixiJS.

## Технологии

- React 19 + TypeScript
- PixiJS 8 + pixi-tiledmap
- Howler.js (аудио)
- Vite

## Запуск

```bash
npm install
npm run dev
```

Сборка: `npm run build`, линтер: `npm run lint`.

## Структура проекта

```text
public/assets/          # Спрайты, тайлсеты, уровни (.tmj)
src/
├── main.tsx            # Точка входа
├── game/               # Игровой движок (чистый TS + PixiJS)
│   ├── core/           # Engine, GameState, Config, Vector2
│   │   └── systems/    # AssetManager, Camera, EventBus, InputManager
│   ├── managers/       # LevelManager
│   ├── objects/        # Entity, Player, Mob, Coin
│   │   └── animation/  # Animator, AnimationConfig
│   ├── renderer/       # Renderer (обертка PixiJS)
│   ├── states/         # PlayingState
│   └── world/          # Level, LevelLoader (Tiled)
└── ui/                 # React-слой
    ├── App.tsx
    ├── components/     # GameCanvas, Hud
    └── hooks/          # useGameEvent (подписка на EventBus)
```

Движок не знает про React: игра пишется в `canvas`, UI получает события через `EventBus`.
