/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React from 'react';
import { useCanvasStore } from '../canvas/CanvasStore';
import { Image, Type, Plus } from 'lucide-react';

export const AssetPlacer: React.FC = () => {
    const { addLayer } = useCanvasStore();

    const handleAddText = () => {
        addLayer({
            type: 'TEXT',
            name: 'New Text',
            visible: true,
            locked: false,
            opacity: 1,
            transform: {
                position: { x: 960, y: 540 },
                scale: 1,
                rotation: 0
            },
            text: 'Double click to edit',
            style: {
                fontSize: 48,
                color: '#ffffff',
                fontFamily: 'Inter'
            }
        });
    };

    const handleAddShape = () => {
        addLayer({
            type: 'SHAPE',
            name: 'Rectangle',
            visible: true,
            locked: false,
            opacity: 1,
            transform: {
                position: { x: 960, y: 540 },
                scale: 1,
                rotation: 0
            },
            style: {
                width: 200,
                height: 200,
                backgroundColor: '#6366f1'
            }
        });
    };

    // Note: Image upload/drag-drop would handle files and upload them, 
    // getting a URL back. For now, we mock adding a placeholder image.
    const handleAddImageMock = () => {
        addLayer({
            type: 'IMAGE',
            name: 'Sample Image',
            visible: true,
            locked: false,
            opacity: 1,
            transform: {
                position: { x: 960, y: 540 },
                scale: 1,
                rotation: 0
            },
            contentUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
            style: {
                width: 400,
                height: 300,
            }
        });
    };

    return (
        <div className="absolute left-6 top-24 bottom-24 w-16 bg-gray-900 border border-gray-800 rounded-xl flex flex-col items-center py-4 space-y-4 z-40 shadow-2xl">
            <button
                onClick={handleAddImageMock}
                className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-all tooltip"
                title="Add Image"
            >
                <Image size={24} />
            </button>
            <button
                onClick={handleAddText}
                className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-all"
                title="Add Text"
            >
                <Type size={24} />
            </button>
            <button
                onClick={handleAddShape}
                className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-all"
                title="Add Shape"
            >
                <Plus size={24} />
            </button>
        </div>
    );
};
