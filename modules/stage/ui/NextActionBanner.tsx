/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Next Action Banner
 * Guides users through the workflow with contextual actions
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Package, Sparkles, Loader2, Check, AlertCircle } from 'lucide-react';
import { useNextAction, useIsRendering, useActiveScene } from '../store';
import './NextActionBanner.css';

interface NextActionBannerProps {
    onUpload?: () => void;
    onSelectObject?: () => void;
    onCompose?: () => void;
    className?: string;
}

export const NextActionBanner: React.FC<NextActionBannerProps> = ({
    onUpload,
    onSelectObject,
    onCompose,
    className = ''
}) => {
    const nextAction = useNextAction();
    const isRendering = useIsRendering();
    const scene = useActiveScene();

    // Don't show if nothing to do or rendering
    if (nextAction.action === 'none' && !isRendering) return null;

    const getIcon = () => {
        if (isRendering) return <Loader2 className="banner-icon spin" />;

        switch (nextAction.action) {
            case 'upload': return <Upload className="banner-icon" />;
            case 'object': return <Package className="banner-icon" />;
            case 'tune':
            case 'compose': return <Sparkles className="banner-icon" />;
            default: return null;
        }
    };

    const getAction = () => {
        if (isRendering) return null;

        switch (nextAction.action) {
            case 'upload':
                return (
                    <button className="banner-action upload" onClick={onUpload}>
                        Upload Design
                    </button>
                );
            case 'object':
                return (
                    <button className="banner-action object" onClick={onSelectObject}>
                        Choose Object
                    </button>
                );
            case 'compose':
                return (
                    <button className="banner-action compose" onClick={onCompose}>
                        Compose Scene
                    </button>
                );
            default:
                return null;
        }
    };

    const getBannerClass = () => {
        let cls = 'next-action-banner';
        if (isRendering) cls += ' rendering';
        else if (scene?.status === 'DONE') cls += ' done';
        else if (scene?.status === 'ERROR') cls += ' error';
        else cls += ` ${nextAction.action}`;
        return cls;
    };

    return (
        <AnimatePresence>
            <motion.div
                className={`${getBannerClass()} ${className}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
            >
                <div className="banner-content">
                    {getIcon()}
                    <span className="banner-message">
                        {isRendering ? 'Composing your scene...' : nextAction.message}
                    </span>
                    {getAction()}
                </div>

                {isRendering && (
                    <div className="banner-progress">
                        <motion.div
                            className="progress-bar"
                            initial={{ width: '0%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 15, ease: 'linear' }}
                        />
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
};

export default NextActionBanner;
