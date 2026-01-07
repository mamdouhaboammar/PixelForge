/**
 * Stage2 UI - Left Bar
 * 
 * Object type selector: Text, Image, Shape, Icon
 */

import React, { useRef } from 'react';
import { Type, Image, Square, Circle, Minus, Sparkles } from 'lucide-react';
import type { Stage2ShapeKind } from '../engine/stage2.types';
import './Stage2LeftBar.css';

interface Stage2LeftBarProps {
    onAddText: () => void;
    onAddImage: (src: string) => void;
    onAddShape: (kind: Stage2ShapeKind) => void;
    onAddIcon: (svgCode: string) => void;
}

export function Stage2LeftBar({
    onAddText,
    onAddImage,
    onAddShape,
    onAddIcon,
}: Stage2LeftBarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            onAddImage(dataUrl);
        };
        reader.readAsDataURL(file);

        // Reset input
        e.target.value = '';
    };

    const handleIconPaste = () => {
        // Simple prompt for SVG code (v1 - can be improved to a modal)
        const svgCode = window.prompt('Paste SVG code:');
        if (svgCode && svgCode.includes('<svg')) {
            onAddIcon(svgCode);
        }
    };

    return (
        <aside className="stage2-leftbar">
            <div className="stage2-leftbar-section">
                <span className="stage2-leftbar-label">Add</span>

                <button
                    className="stage2-leftbar-btn"
                    onClick={onAddText}
                    title="Add Text"
                    aria-label="Add text block"
                >
                    <Type size={20} />
                    <span>Text</span>
                </button>

                <button
                    className="stage2-leftbar-btn"
                    onClick={handleImageClick}
                    title="Add Image"
                    aria-label="Add image"
                >
                    <Image size={20} />
                    <span>Image</span>
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                <div className="stage2-leftbar-dropdown">
                    <button
                        className="stage2-leftbar-btn"
                        title="Add Shape"
                        aria-label="Add shape"
                    >
                        <Square size={20} />
                        <span>Shape</span>
                    </button>
                    <div className="stage2-leftbar-dropdown-menu">
                        <button onClick={() => onAddShape('rectangle')}>
                            <Square size={16} /> Rectangle
                        </button>
                        <button onClick={() => onAddShape('circle')}>
                            <Circle size={16} /> Circle
                        </button>
                        <button onClick={() => onAddShape('line')}>
                            <Minus size={16} /> Line
                        </button>
                    </div>
                </div>

                <button
                    className="stage2-leftbar-btn"
                    onClick={handleIconPaste}
                    title="Add Icon (paste SVG)"
                    aria-label="Add icon"
                >
                    <Sparkles size={20} />
                    <span>Icon</span>
                </button>
            </div>
        </aside>
    );
}
