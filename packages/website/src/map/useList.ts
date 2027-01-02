import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { LIST_BUTTON } from '../scene/ViewSwitch.tsx';

/** On a phone the list stays away until somebody asks for it. A card may lie over it. */
export function useList(hasCard: boolean, onCloseCard: () => void) {
    const [isListOpen, setListOpen] = useState(false);
    const panel = useRef<HTMLDivElement>(null);
    const closeList = () => {
        flushSync(() => setListOpen(false));
        document.getElementById(LIST_BUTTON)?.focus();
    };
    const toggleList = () => {
        if (isListOpen && !hasCard) {
            closeList();
            return;
        }
        // Whoever asks for the list while a card lies over it wants the card gone.
        flushSync(() => setListOpen(true));
        onCloseCard();
        panel.current?.focus();
    };
    return { panel, isListOpen, closeList, toggleList };
}
