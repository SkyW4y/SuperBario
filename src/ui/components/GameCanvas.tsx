import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../../game/core/Engine';
import { eventBus } from '../../game/core/systems/EventBus';

interface GameCanvasProps {
    width?: number;
    height?: number;
    startLevel?: number;
    onEngineReady?: () => void;
    onError?: (message: string) => void;
}

export function GameCanvas({
    width = 1280,
    height = 720,
    startLevel = 0,
    onEngineReady,
    onError,
}: GameCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Колбэки через ref
    const readyRef = useRef(onEngineReady);
    const errorRef = useRef(onError);

    useEffect(() => {
        readyRef.current = onEngineReady;
        errorRef.current = onError;
    }, [onEngineReady, onError]);

    useEffect(() => {
        let cancelled = false;

        const initGame = async () => {
            if (!canvasRef.current) {
                const message = 'Canvas element not found';
                setError(message);
                errorRef.current?.(message);
                return;
            }

            try {
                setError(null);
                const engine = new GameEngine(canvasRef.current);
                engineRef.current = engine;

                await engine.start(startLevel);

                if (cancelled) {
                    // Размонтирование во время async-старта
                    try { engine.stop(); } catch { /* движок уже остановлен */ }
                    return;
                }

                setLoading(false);
                readyRef.current?.();
            } catch (err) {
                console.error('Failed to start game engine:', err);
                if (cancelled) return;
                const message = err instanceof Error ? err.message : 'Unknown error';
                setError(message);
                errorRef.current?.(message);
            }
        };

        void initGame();

        return () => {
            cancelled = true;
            const engine = engineRef.current;
            engineRef.current = null;
            try {
                engine?.stop();
            } catch (err) {
                console.error('Error while stopping game engine:', err);
            }
            eventBus.clear();
        };
    }, [startLevel]);

    return (
        <div className="canvas-holder">
            <canvas ref={canvasRef} width={width} height={height} className="game-canvas" />

            {(loading || error) && (
                <div className="frame-overlay engine-overlay">
                    <p className="overlay-text">
                        {error ? `Ошибка движка: ${error}` : 'Инициализация движка…'}
                    </p>
                </div>
            )}
        </div>
    );
}
