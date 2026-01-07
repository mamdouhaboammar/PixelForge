/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


type ShortcutHandler = (e: KeyboardEvent) => void;

interface ShortcutDef {
    handler: ShortcutHandler;
    description: string;
}

export class KeyboardEngine {
    private shortcuts: Map<string, ShortcutDef> = new Map();
    private listeners: Set<(shortcuts: Record<string, string>) => void> = new Set();

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener('keydown', this.handleKeyDown.bind(this));
        }
    }

    private handleKeyDown(e: KeyboardEvent) {
        // Ignore if input/textarea is focused, unless modifier key is pressed (like Ctrl+Enter)
        const target = e.target as HTMLElement;
        const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
        
        if (isInput && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== 'Escape') {
            return;
        }

        const key = this.getKeyId(e);
        const def = this.shortcuts.get(key);

        if (def) {
            e.preventDefault();
            def.handler(e);
        }
    }

    private getKeyId(e: KeyboardEvent | string): string {
        if (typeof e === 'string') return e.toLowerCase();
        
        const parts = [];
        if (e.ctrlKey) parts.push('ctrl');
        if (e.metaKey) parts.push('meta');
        if (e.altKey) parts.push('alt');
        if (e.shiftKey) parts.push('shift');
        parts.push(e.key.toLowerCase());
        
        return parts.join('+');
    }

    /**
     * Register a global shortcut
     */
    register(key: string, handler: ShortcutHandler, description: string) {
        const id = this.getKeyId(key);
        this.shortcuts.set(id, { handler, description });
        this.notifyChange();
        return () => this.unregister(key);
    }

    unregister(key: string) {
        const id = this.getKeyId(key);
        this.shortcuts.delete(id);
        this.notifyChange();
    }

    getShortcuts(): Record<string, string> {
        const result: Record<string, string> = {};
        this.shortcuts.forEach((val, key) => {
            result[key] = val.description;
        });
        return result;
    }

    subscribe(cb: (shortcuts: Record<string, string>) => void) {
        this.listeners.add(cb);
        return () => this.listeners.delete(cb);
    }

    private notifyChange() {
        const data = this.getShortcuts();
        this.listeners.forEach(cb => cb(data));
    }
}

export const keyboardEngine = new KeyboardEngine();
