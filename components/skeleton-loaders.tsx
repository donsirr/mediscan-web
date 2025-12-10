'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Pill, FileText, CheckCircle2 } from 'lucide-react';

/**
 * Skeleton loader for the medication list during data loading.
 * Provides calm, non-jarring loading states.
 */
export function MedicationListSkeleton() {
    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Conflict Section Skeleton */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <Skeleton className="h-5 w-40" />
                </div>
                <div className="p-6 space-y-4">
                    {/* 3 Conflict Card Skeletons */}
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="border border-slate-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
                                <Skeleton className="h-4 w-4 rounded-full" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-5 w-28" />
                                    <Skeleton className="h-4 w-20" />
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-5 w-28" />
                                    <Skeleton className="h-4 w-20" />
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-9 w-full" />
                                    <Skeleton className="h-9 w-full" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Verified Section Skeleton */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <Skeleton className="h-5 w-36" />
                    </div>
                    <Skeleton className="h-5 w-5" />
                </div>
            </div>
        </div>
    );
}

/**
 * Skeleton loader for the document viewer panel.
 */
export function DocumentViewerSkeleton() {
    return (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
                <Skeleton className="h-5 w-32" />
            </div>
            <div className="min-h-[500px] bg-slate-100 flex items-center justify-center relative">
                <div className="text-center">
                    <Skeleton className="h-16 w-16 mx-auto mb-3 rounded-lg" />
                    <Skeleton className="h-4 w-32 mx-auto mb-2" />
                    <Skeleton className="h-3 w-24 mx-auto" />
                </div>
                {/* Floating toolbar skeleton */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg px-4 py-2 flex gap-2">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                </div>
            </div>
        </div>
    );
}

/**
 * Full workbench skeleton combining document viewer and medication list.
 */
export function WorkbenchSkeleton() {
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header Skeleton */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-4 w-28" />
                    </div>
                    <Skeleton className="h-9 w-20 rounded-md" />
                </div>
            </header>

            {/* Main Content Skeleton */}
            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-5">
                        <DocumentViewerSkeleton />
                    </div>
                    <div className="col-span-7">
                        <MedicationListSkeleton />
                    </div>
                </div>
            </main>
        </div>
    );
}

/**
 * Conflict card skeleton for individual loading states.
 */
export function ConflictCardSkeleton() {
    return (
        <div className="border border-slate-200 rounded-lg p-4 mb-4 animate-pulse">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-20" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-20" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-9 w-full" />
                </div>
            </div>
        </div>
    );
}
