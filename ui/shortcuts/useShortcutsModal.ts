/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useEffect, useCallback } from 'react';
import { ShortcutEventBus } from '../../core/shortcuts/ShortcutOrchestrator';
import { ShortcutRegistryEntry } from '../../core/shortcuts/ShortcutTypes';
import { getAllShortcuts } from '../../core/shortcuts/ShortcutRegistry';

export const useShortcutsModal = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('All');

    const openModal = useCallback(() => {
        setIsOpen(true);
        setSearchQuery('');
    }, []);

    const closeModal = useCallback(() => {
        setIsOpen(false);
        // Return focus logic handles itself via Floating UI or similar usually,
        // but for now we just close state.
    }, []);

    const toggleModal = useCallback(() => {
        setIsOpen(prev => !prev);
    }, []);

    useEffect(() => {
        const removeOpenListener = ShortcutEventBus.on('ui.shortcuts.open', openModal);
        const removeCloseListener = ShortcutEventBus.on('ui.shortcuts.close', closeModal);

        // Also listen for implicit close actions if needed
        const removeCancelListener = ShortcutEventBus.on('ui.cancel', () => {
            if (isOpen) closeModal();
        });

        return () => {
            removeOpenListener();
            removeCloseListener();
            removeCancelListener();
        };
    }, [isOpen, openModal, closeModal]);

    // Filter shortcuts
    const allShortcuts = getAllShortcuts();

    // Get unique categories
    const categories = ['All', ...Array.from(new Set(allShortcuts.map(s => s.category)))];

    const filteredShortcuts = allShortcuts.filter(shortcut => {
        // 1. Filter by category
        if (activeCategory !== 'All' && shortcut.category !== activeCategory) return false;

        // 2. Filter by search query
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            return (
                shortcut.title.toLowerCase().includes(q) ||
                (shortcut.description && shortcut.description.toLowerCase().includes(q)) ||
                shortcut.keys.toLowerCase().includes(q)
            );
        }

        return true;
    });

    // Group by category for display if viewing "All"
    const shortcutsByCategory = filteredShortcuts.reduce((acc, shortcut) => {
        if (!acc[shortcut.category]) acc[shortcut.category] = [];
        acc[shortcut.category].push(shortcut);
        return acc;
    }, {} as Record<string, ShortcutRegistryEntry[]>);

    return {
        isOpen,
        closeModal,
        searchQuery,
        setSearchQuery,
        activeCategory,
        setActiveCategory,
        categories,
        shortcutsByCategory,
        filteredShortcuts
    };
};
