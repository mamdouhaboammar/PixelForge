/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';

interface CodeBlockProps {
    title?: string;
    content: string;
    className?: string;
    maxHeight?: number;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ title, content, className, maxHeight = 260 }) => {
    return (
        <div className={`bg-gray-950 text-gray-100 rounded-lg border border-gray-800 shadow-inner ${className || ''}`}>
            {title && (
                <div className="px-3 py-2 text-xs font-semibold text-gray-300 border-b border-gray-800">
                    {title}
                </div>
            )}
            <pre
                className="p-3 text-xs font-mono overflow-auto"
                style={{ maxHeight }}
            >
                {content}
            </pre>
        </div>
    );
};

export default CodeBlock;
