/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

// Guards to prevent shortcuts from firing in wrong contexts
export const ShortcutGuards = {
    notTyping: (): boolean => {
        if (typeof document === 'undefined') return true;
        const activeElement = document.activeElement as HTMLElement;
        const isInput =
            activeElement.tagName === 'INPUT' ||
            activeElement.tagName === 'TEXTAREA' ||
            activeElement.isContentEditable ||
            activeElement.closest('[data-hotkeys-scope="typing"]');

        return !isInput;
    },

    modalClosed: (): boolean => {
        // This assumes we have a way to check if a modal is open.
        // Ideally this should be connected to a global modal state or check for modal DOM presence.
        // For v1, checking for a common modal class or attribute is a pragmatic approach,
        // or relying on the 'active element' check if focus is trapped.
        // BETTER: Check if body has 'overflow-hidden' which is common for modals,
        // OR allow the orchestrator to inject this state.

        // Fallback simple check:
        return !document.querySelector('[role="dialog"]');
    },

    modalOpen: (): boolean => {
        return !!document.querySelector('[role="dialog"]');
    }
};

export const checkGuard = (rule: string): boolean => {
    if (rule === 'notTyping') return ShortcutGuards.notTyping();
    if (rule === 'modalClosed') return ShortcutGuards.modalClosed();
    if (rule === 'modalOpen') return ShortcutGuards.modalOpen();

    // Dynamic tool checks would normally check the URL or a global store
    if (rule.startsWith('toolActive:')) {
        const tool = rule.split(':')[1];
        return window.location.pathname.includes(tool); // Simple URL check for now
    }

    return true;
};
