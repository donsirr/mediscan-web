'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { FileText, Pill, AlertCircle, HelpCircle, Check } from 'lucide-react';
import type { ConflictItem } from '@/lib/mock-data';

interface ConflictCardProps {
    conflict: ConflictItem;
    onResolve: (conflictId: string, resolution: 'keep_order' | 'keep_bottle' | undefined) => void;
}

export function ConflictCard({ conflict, onResolve }: ConflictCardProps) {
    const getConflictLabel = () => {
        switch (conflict.type) {
            case 'dosage_mismatch':
                return 'Dosage Mismatch';
            case 'frequency_mismatch':
                return 'Frequency Mismatch';
            case 'missing':
                return 'Not Found in Scan';
            case 'new':
                return 'New Medication Found';
            case 'name_mismatch':
                return 'Name Mismatch';
            default:
                return 'Conflict';
        }
    };

    const getConflictIcon = () => {
        switch (conflict.type) {
            case 'dosage_mismatch':
            case 'frequency_mismatch':
            case 'name_mismatch':
                return <AlertCircle className="w-4 h-4 text-rose-500" />;
            case 'missing':
                return <HelpCircle className="w-4 h-4 text-amber-500" />;
            case 'new':
                return <Pill className="w-4 h-4 text-blue-500" />;
            default:
                return <AlertCircle className="w-4 h-4 text-rose-500" />;
        }
    };

    const getConflictTooltip = () => {
        switch (conflict.type) {
            case 'dosage_mismatch':
                return 'The ordered dosage differs from what was scanned';
            case 'frequency_mismatch':
                return 'The ordered frequency differs from the bottle label';
            case 'missing':
                return 'This medication was ordered but not found in scan';
            case 'new':
                return 'This medication was found in scan but not on order';
            case 'name_mismatch':
                return 'The medication name differs between order and bottle';
            default:
                return 'A discrepancy was detected';
        }
    };

    // Get confidence display for scanned medication
    const getConfidenceBadge = () => {
        if (!conflict.scanned) return null;
        const score = conflict.scanned.confidenceScore;
        const percentage = Math.round(score * 100);

        let colorClass = 'text-emerald-600 bg-emerald-50';
        if (score < 0.7) {
            colorClass = 'text-rose-600 bg-rose-50';
        } else if (score < 0.9) {
            colorClass = 'text-amber-600 bg-amber-50';
        }

        return (
            <span className={`text-xs px-1.5 py-0.5 rounded ${colorClass}`}>
                {percentage}% match
            </span>
        );
    };

    const isKeepOrderSelected = conflict.resolution === 'keep_order';
    const isKeepBottleSelected = conflict.resolution === 'keep_bottle';

    return (
        <TooltipProvider delayDuration={300}>
            <div className={`mb-4 rounded-lg p-4 border transition-all ${conflict.resolved
                ? 'border-emerald-200 bg-emerald-50/30'
                : 'border-rose-200 bg-rose-50/30'
                }`}>
                {/* Conflict Type Label */}
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-rose-100">
                    <div className="flex items-center gap-2">
                        <Tooltip>
                            <TooltipTrigger>
                                {getConflictIcon()}
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{getConflictTooltip()}</p>
                            </TooltipContent>
                        </Tooltip>
                        <span className={`text-sm font-medium ${conflict.resolved ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {getConflictLabel()}
                        </span>
                    </div>
                    {conflict.resolved && (
                        <div className="flex items-center gap-1 text-emerald-600 text-sm">
                            <Check className="w-4 h-4" />
                            <span>Resolved</span>
                        </div>
                    )}
                </div>

                {/* Three Column Grid */}
                <div className="grid grid-cols-3 gap-4">
                    {/* Col 1: Ordered (from Document) */}
                    <div className="space-y-1">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide cursor-help inline-flex">
                                    Ordered
                                </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" align="start">
                                <p>From physician's medication order</p>
                            </TooltipContent>
                        </Tooltip>
                        {conflict.ordered ? (
                            <div>
                                <p className="font-medium text-slate-900">{conflict.ordered.name}</p>
                                <p className="text-sm text-slate-600">{conflict.ordered.dosage}</p>
                                <p className="text-xs text-slate-400">{conflict.ordered.frequency}</p>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-400 italic">Not on order</p>
                        )}
                    </div>

                    {/* Col 2: Scanned (from Bottle) */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide cursor-help">
                                        Scanned
                                    </p>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>From bottle label scan</p>
                                </TooltipContent>
                            </Tooltip>
                            {getConfidenceBadge()}
                        </div>
                        {conflict.scanned ? (
                            <div>
                                <p className="font-medium text-slate-900">{conflict.scanned.name}</p>
                                <p className="text-sm text-slate-600">{conflict.scanned.dosage}</p>
                                <p className="text-xs text-slate-400">{conflict.scanned.frequency}</p>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-400 italic">Not found</p>
                        )}
                    </div>

                    {/* Col 3: Action Buttons */}
                    <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                            Action
                        </p>
                        <div className="flex flex-col gap-2">
                            {conflict.ordered && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={isKeepOrderSelected ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => onResolve(conflict.id, isKeepOrderSelected ? undefined : 'keep_order')}
                                            className={`justify-start gap-2 h-9 w-full transition-all ${isKeepOrderSelected
                                                ? 'bg-blue-600 text-white hover:bg-blue-700 ring-2 ring-blue-300'
                                                : 'border-slate-200 hover:bg-slate-100'
                                                }`}
                                        >
                                            <FileText className="w-4 h-4" />
                                            <span className="text-sm">Keep Order</span>
                                            {isKeepOrderSelected && <Check className="w-4 h-4 ml-auto" />}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="left">
                                        <p>Use the physician's ordered medication</p>
                                    </TooltipContent>
                                </Tooltip>
                            )}
                            {conflict.scanned && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={isKeepBottleSelected ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => onResolve(conflict.id, isKeepBottleSelected ? undefined : 'keep_bottle')}
                                            className={`justify-start gap-2 h-9 w-full transition-all ${isKeepBottleSelected
                                                ? 'bg-blue-600 text-white hover:bg-blue-700 ring-2 ring-blue-300'
                                                : 'border-slate-200 hover:bg-slate-100'
                                                }`}
                                        >
                                            <Pill className="w-4 h-4" />
                                            <span className="text-sm">Keep Bottle</span>
                                            {isKeepBottleSelected && <Check className="w-4 h-4 ml-auto" />}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="left">
                                        <p>Use the scanned bottle label medication</p>
                                    </TooltipContent>
                                </Tooltip>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </TooltipProvider>
    );
}
