/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

// Flexible scene interface - works with both old and new store
interface TabScene {
    id: string;
    name: string;
    status?: string;
}

interface SceneTabsProps {
    scenes: TabScene[];
    activeId: string | null;
    onSelect: (id: string) => void;
    onDelete?: (id: string) => void;
    onRename?: (id: string, name: string) => void;
}

export const SceneTabs: React.FC<SceneTabsProps> = ({
    scenes,
    activeId,
    onSelect,
    onDelete,
    onRename
}) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editingId && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editingId]);

    const handleDelete = (e: React.MouseEvent, sceneId: string) => {
        e.stopPropagation();
        if (onDelete) {
            onDelete(sceneId);
        }
    };

    const handleDoubleClick = (e: React.MouseEvent, scene: TabScene) => {
        if (!onRename) return;
        e.stopPropagation();
        setEditingId(scene.id);
        setEditValue(scene.name);
    };

    const handleRename = (sceneId: string) => {
        const trimmedValue = editValue.trim();
        const currentScene = scenes.find(s => s.id === sceneId);
        if (trimmedValue && trimmedValue !== currentScene?.name && onRename) {
            onRename(sceneId, trimmedValue);
        }
        setEditingId(null);
        setEditValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent, sceneId: string) => {
        if (e.key === 'Enter') {
            handleRename(sceneId);
        } else if (e.key === 'Escape') {
            setEditingId(null);
            setEditValue('');
        }
    };

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'completed':
            case 'DONE':
                return 'bg-green-500';
            case 'rendering':
            case 'RENDERING':
                return 'bg-blue-500 animate-pulse';
            case 'failed':
            case 'ERROR':
                return 'bg-red-500';
            case 'READY':
                return 'bg-amber-400';
            default:
                return 'bg-gray-300';
        }
    };

    return (
        <div className="flex items-center gap-1">
            {scenes.map((scene) => (
                <div
                    key={scene.id}
                    onClick={() => !editingId && onSelect(scene.id)}
                    onDoubleClick={(e) => handleDoubleClick(e, scene)}
                    className={`relative flex items-center gap-2.5 h-10 px-4 rounded-xl text-[13px] font-semibold transition-all whitespace-nowrap group cursor-pointer ${activeId === scene.id
                        ? 'bg-white text-blue-600 shadow-sm border border-gray-100'
                        : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100/50'
                        }`}
                >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${getStatusColor(scene.status)}`} />

                    {editingId === scene.id ? (
                        <div className="flex items-center gap-1">
                            <input
                                ref={inputRef}
                                type="text"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, scene.id)}
                                onBlur={() => handleRename(scene.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-24 h-6 px-2 text-[13px] font-semibold bg-blue-50 border border-blue-200 rounded-md outline-none focus:ring-2 focus:ring-blue-500/30"
                            />
                        </div>
                    ) : (
                        <span
                            className="max-w-[120px] truncate select-none"
                            title={onRename ? "Double-click to rename" : undefined}
                        >
                            {scene.name}
                        </span>
                    )}

                    {scenes.length > 1 && editingId !== scene.id && onDelete && (
                        <div
                            onClick={(e) => handleDelete(e, scene.id)}
                            className="w-5 h-5 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all cursor-pointer"
                        >
                            <X size={12} strokeWidth={2.5} />
                        </div>
                    )}

                    {activeId === scene.id && !editingId && (
                        <motion.div
                            layoutId="activeTab"
                            className="absolute -bottom-[1px] left-3 right-3 h-0.5 bg-blue-500 rounded-full"
                        />
                    )}
                </div>
            ))}
        </div>
    );
};

