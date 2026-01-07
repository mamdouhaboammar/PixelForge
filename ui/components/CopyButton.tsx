/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
    label: string;
    onCopy: () => Promise<void> | void;
    className?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({ label, onCopy, className }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await onCopy();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium hover:bg-gray-50 transition ${className || ''}`}
            aria-label={label}
        >
            {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
            {copied ? 'Copied' : label}
        </button>
    );
};

export default CopyButton;
