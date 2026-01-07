
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Tooltip } from '../../../../ui/components';

interface SegmentOption<T> {
    value: T;
    label: string;
    icon?: React.ReactNode;
    tooltip?: string;
}

interface SegmentedControlProps<T extends string> {
    options: SegmentOption<T>[];
    value: T;
    onChange: (value: T) => void;
    size?: 'sm' | 'md';
    label?: string;
    columns?: number;
}

export function SegmentedControl<T extends string>({
    options,
    value,
    onChange,
    size = 'sm',
    label,
    columns,
}: SegmentedControlProps<T>) {
    const sizeClasses = size === 'sm'
        ? 'text-[11px] px-2 py-1.5'
        : 'text-xs px-3 py-2';

    const gridCols = columns
        ? `grid-cols-${columns}`
        : options.length <= 3
            ? 'grid-cols-3'
            : options.length <= 5
                ? 'grid-cols-5'
                : 'grid-cols-6';

    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {label}
                </label>
            )}
            <div
                className={`grid ${gridCols} gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg`}
                style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
            >
                {options.map((option) => {
                    const isActive = value === option.value;
                    const button = (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => onChange(option.value)}
                            className={`
                ${sizeClasses}
                flex items-center justify-center gap-1 
                font-medium rounded-md capitalize
                transition-all duration-150 ease-out
                focus:outline-none focus:ring-2 focus:ring-blue-500/50
                ${isActive
                                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-700/50'
                                }
              `}
                        >
                            {option.icon && <span className="w-3.5 h-3.5">{option.icon}</span>}
                            <span className="truncate">{option.label}</span>
                        </button>
                    );

                    /* Fix: Use (Tooltip as any) to bypass key prop validation issues in map */
                    return option.tooltip ? (
                        <Tooltip key={option.value as any} content={option.tooltip} placement="bottom">
                            {button}
                        </Tooltip>
                    ) : button;
                })}
            </div>
        </div>
    );
}