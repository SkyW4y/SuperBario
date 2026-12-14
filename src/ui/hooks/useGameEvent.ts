import { useEffect } from 'react';
import { eventBus } from '../../game/core/systems/EventBus';
import type { EventName, EventHandler } from '../../game/core/systems/EventBus';

export function useGameEvent<K extends EventName>(type: K, handler: EventHandler<K>): void {
    useEffect(() => {
        return eventBus.on(type, handler);
    }, [type, handler]);
}