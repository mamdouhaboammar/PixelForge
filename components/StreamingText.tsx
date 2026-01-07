/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * StreamingText Component - Real-time AI Response Display
 * 
 * Features:
 * - Typewriter effect for streaming text
 * - Typing cursor animation
 * - Markdown rendering support
 * - Configurable animation speed
 */

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StreamingTextProps {
    /** The text content (can update in real-time) */
    text: string;
    /** Whether currently streaming */
    isStreaming: boolean;
    /** Optional: simulate typewriter effect even for complete text */
    typewriterEffect?: boolean;
    /** Characters per tick for typewriter effect */
    charsPerTick?: number;
    /** Tick interval in ms */
    tickInterval?: number;
    /** Additional CSS classes */
    className?: string;
    /** Text direction */
    dir?: 'ltr' | 'rtl';
}

export const StreamingText: React.FC<StreamingTextProps> = ({
    text,
    isStreaming,
    typewriterEffect = false,
    charsPerTick = 3,
    tickInterval = 30,
    className = '',
    dir = 'ltr',
}) => {
    const [displayText, setDisplayText] = useState('');
    const [showCursor, setShowCursor] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    // For typewriter effect on non-streaming text
    useEffect(() => {
        if (!isStreaming && typewriterEffect && text && displayText !== text) {
            const timer = setInterval(() => {
                setDisplayText(prev => {
                    const nextLength = Math.min(prev.length + charsPerTick, text.length);
                    if (nextLength >= text.length) {
                        clearInterval(timer);
                        return text;
                    }
                    return text.slice(0, nextLength);
                });
            }, tickInterval);

            return () => clearInterval(timer);
        }
    }, [text, isStreaming, typewriterEffect, charsPerTick, tickInterval]);

    // For real streaming, use text directly
    const finalText = isStreaming ? text : (typewriterEffect ? displayText : text);

    // Cursor blink animation
    useEffect(() => {
        if (!isStreaming && !typewriterEffect) {
            setShowCursor(false);
            return;
        }

        const cursorTimer = setInterval(() => {
            setShowCursor(prev => !prev);
        }, 530);

        return () => clearInterval(cursorTimer);
    }, [isStreaming, typewriterEffect]);

    // Auto-scroll to bottom during streaming
    useEffect(() => {
        if (isStreaming && containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
    }, [finalText, isStreaming]);

    // Parse markdown-like syntax (basic)
    const renderText = (content: string) => {
        // Split by newlines and handle basic formatting
        return content.split('\n').map((line, i) => {
            // Bold text
            let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            // Inline code
            formattedLine = formattedLine.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-sm">$1</code>');

            return (
                <span key={i} className="block">
                    <span dangerouslySetInnerHTML={{ __html: formattedLine }} />
                    {i < content.split('\n').length - 1 && <br />}
                </span>
            );
        });
    };

    if (!text && !isStreaming) {
        return null;
    }

    return (
        <motion.div
            ref={containerRef}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative overflow-auto ${className}`}
            dir={dir}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key="text-content"
                    className="whitespace-pre-wrap break-words"
                >
                    {renderText(finalText)}

                    {/* Typing Cursor */}
                    {(isStreaming || (typewriterEffect && displayText !== text)) && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: showCursor ? 1 : 0 }}
                            className="inline-block w-0.5 h-4 bg-blue-500 ml-0.5 align-text-bottom"
                            style={{ marginInlineStart: '2px' }}
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Streaming Indicator */}
            {isStreaming && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute top-0 right-0 flex items-center gap-2 text-xs text-blue-500"
                >
                    <span className="flex gap-1">
                        <motion.span
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                            className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                        />
                        <motion.span
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                            className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                        />
                        <motion.span
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                            className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                        />
                    </span>
                </motion.div>
            )}
        </motion.div>
    );
};

export default StreamingText;
