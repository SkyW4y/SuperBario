import { useCallback, useState } from 'react';
import { useGameEvent } from '../hooks/useGameEvent';

interface HudProps {
    initialLevel: number;
    onMenu: () => void;
}

const MAX_HP = 3;

// Полоса поверх канваса: HP/очки/монеты/уровень.
export function Hud({ initialLevel, onMenu }: HudProps) {
    const [hp, setHp] = useState(MAX_HP);
    const [score, setScore] = useState(0);
    const [coins, setCoins] = useState({ collected: 0, total: 0 });
    const [level, setLevel] = useState(initialLevel);
    const [levelLoading, setLevelLoading] = useState(false);

    const handleHp = useCallback((p: { hp: number }) => setHp(p.hp), []);
    const handleScore = useCallback((p: { score: number }) => setScore(p.score), []);
    const handleCoins = useCallback((p: { collected: number; total: number }) => setCoins(p), []);
    const handleLevelChanged = useCallback((p: { index: number }) => {
        setLevel(p.index);
        setLevelLoading(false);
    }, []);
    const handleLevelLoading = useCallback(() => setLevelLoading(true), []);

    useGameEvent('HP_CHANGED', handleHp);
    useGameEvent('SCORE_CHANGED', handleScore);
    useGameEvent('COINS_CHANGED', handleCoins);
    useGameEvent('LEVEL_CHANGED', handleLevelChanged);
    useGameEvent('LEVEL_LOADING', handleLevelLoading);

    return (
        <div className="hud">
            <div className="hud-group">
                <div className="hearts" aria-label={`HP: ${hp}/${MAX_HP}`}>
                    {Array.from({ length: MAX_HP }, (_, i) => (
                        <span key={i} className={i < hp ? 'heart filled' : 'heart empty'}>
                            {i < hp ? '♥' : '♡'}
                        </span>
                    ))}
                </div>
                <span className="hud-coins">
                    <span className="coin-glyph">◉</span> {coins.collected}/{coins.total}
                </span>
            </div>

            <div className="hud-level">УРОВЕНЬ {level}</div>

            <div className="hud-group">
                <span className="hud-score">ОЧКИ {score}</span>
                <button type="button" className="pixel-btn hud-menu-btn" onClick={onMenu}>
                    Меню
                </button>
            </div>

            {levelLoading && <div className="level-banner">Загрузка…</div>}
        </div>
    );
}
