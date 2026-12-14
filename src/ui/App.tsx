import { useCallback, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Hud } from './components/Hud';
import { useGameEvent } from './hooks/useGameEvent';
import './App.css';

type Screen = 'menu' | 'select' | 'loading' | 'playing' | 'over' | 'won';

interface RunResult {
    won: boolean;
    level: number;
    score: number;
    coins: { collected: number; total: number };
    hp: number;
}

const LEVEL_COUNT = 3;
const MAX_HP = 3;

function App() {
    const [screen, setScreen] = useState<Screen>('menu');
    const [levelIndex, setLevelIndex] = useState(0);
    const [runId, setRunId] = useState(0);
    const [result, setResult] = useState<RunResult | null>(null);

    const startRun = useCallback((level: number) => {
        setLevelIndex(level);
        setResult(null);
        setRunId(id => id + 1);
        setScreen('loading');
    }, []);

    const goMenu = useCallback(() => setScreen('menu'), []);

    const handleEngineReady = useCallback(() => {
        setScreen(current => (current === 'loading' ? 'playing' : current));
    }, []);

    // Ошибка старта движка (например, отсутствующая карта)
    const handleEngineError = useCallback(() => setScreen('menu'), []);

    // Идентичность обработчиков привязана к runId: eventBus.clear() в cleanup
    // GameCanvas уничтожает слушателей, на новом run подписка восстанавливается.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 
    const handleLevelChanged = useCallback(() => setScreen('playing'), [runId]);

    const handleGameOver = useCallback(({ score }: { score: number }) => {
        setResult({
            won: false,
            level: levelIndex + 1,
            score,
            coins: { collected: 0, total: 0 },
            hp: 0,
        });
        setScreen('over');
        // eslint-disable-next-line react-hooks/exhaustive-deps -- runId/levelIndex в deps намеренно
    }, [runId, levelIndex]);

    const handleLevelComplete = useCallback((p: {
        level: number;
        score: number;
        coins: { collected: number; total: number };
        hp: number;
    }) => {
        setResult({ won: true, level: p.level, score: p.score, coins: p.coins, hp: p.hp });
        setScreen('won');
        // eslint-disable-next-line react-hooks/exhaustive-deps -- runId в deps
    }, [runId]);

    useGameEvent('LEVEL_CHANGED', handleLevelChanged);
    useGameEvent('GAME_OVER', handleGameOver);
    useGameEvent('LEVEL_COMPLETE', handleLevelComplete);

    const gameMounted =
        screen === 'loading' || screen === 'playing' || screen === 'over' || screen === 'won';

    return (
        <div className="app">
            {screen === 'menu' && (
                <div className="fullscreen-bg menu-screen">
                    <h1 className="game-title">SUPER BARIO</h1>
                    <div className="menu-buttons">
                        <button type="button" className="pixel-btn" onClick={() => startRun(0)}>
                            Играть
                        </button>
                        <button type="button" className="pixel-btn" onClick={() => setScreen('select')}>
                            Выбор уровня
                        </button>
                    </div>
                    <p className="controls-hint">
                        A / D или ← / → — движение&nbsp;&nbsp;·&nbsp;&nbsp;Space — прыжок
                    </p>
                </div>
            )}

            {screen === 'select' && (
                <div className="fullscreen-bg menu-screen">
                    <h1 className="game-title title-small">Выбор уровня</h1>
                    <div className="level-grid">
                        {Array.from({ length: LEVEL_COUNT }, (_, i) => (
                            <button
                                key={i}
                                type="button"
                                className="level-card"
                                onClick={() => startRun(i)}
                            >
                                <span className="level-card-title">Уровень {i + 1}</span>
                                <span className="level-card-sub">level{i + 1}</span>
                            </button>
                        ))}
                    </div>
                    <button type="button" className="pixel-btn back-btn" onClick={goMenu}>
                        В меню
                    </button>
                </div>
            )}

            {gameMounted && (
                <div className="game-shell">
                    <div className="canvas-frame">
                        <GameCanvas
                            key={`${levelIndex}-${runId}`}
                            startLevel={levelIndex}
                            onEngineReady={handleEngineReady}
                            onError={handleEngineError}
                        />

                        <Hud initialLevel={levelIndex + 1} onMenu={goMenu} />

                        {screen === 'loading' && (
                            <div className="frame-overlay loading-overlay">
                                <div className="spinner" />
                                <p className="overlay-text">Загрузка…</p>
                                <button type="button" className="pixel-btn hud-menu-btn" onClick={goMenu}>
                                    В меню
                                </button>
                            </div>
                        )}

                        {(screen === 'over' || screen === 'won') && result && (
                            <div className="frame-overlay result-overlay">
                                <h2 className={result.won ? 'result-title won' : 'result-title'}>
                                    {result.won ? `УРОВЕНЬ ${result.level} ПРОЙДЕН` : 'ИГРА ОКОНЧЕНА'}
                                </h2>

                                {result.won ? (
                                    <div className="result-stats">
                                        <p className="result-score">Счёт: {result.score}</p>
                                        <p className="result-score">
                                            Монеты: {result.coins.collected}/{result.coins.total}
                                        </p>
                                        <p className="result-score">HP: {result.hp}/{MAX_HP}</p>
                                    </div>
                                ) : (
                                    <p className="result-score">Итоговый счёт: {result.score}</p>
                                )}

                                <div className="result-buttons">
                                    {result.won ? (
                                        <button type="button" className="pixel-btn" onClick={goMenu}>
                                            В меню
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                className="pixel-btn"
                                                onClick={() => startRun(levelIndex)}
                                            >
                                                Заново
                                            </button>
                                            <button type="button" className="pixel-btn" onClick={goMenu}>
                                                В меню
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="scanlines" />
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
