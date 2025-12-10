'use client';

import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { UploadCloud, Smartphone, QrCode, Loader2, Pill, ArrowRight } from 'lucide-react';

interface IngestionPageProps {
    onSimulateScan: () => void;
    isScanning: boolean;
}

export function IngestionPage({ onSimulateScan, isScanning }: IngestionPageProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDropzoneClick = () => {
        fileInputRef.current?.click();
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // In real app, would handle the files
        const files = e.dataTransfer.files;
        console.log('Dropped files:', files);
    };

    return (
        <TooltipProvider delayDuration={300}>
            <div className="min-h-screen bg-slate-50">
                {/* Header */}
                <header className="bg-white border-b border-slate-200">
                    <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                                <Pill className="w-5 h-5 text-white" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h1 className="font-semibold text-slate-900">Mediscan</h1>
                                <p className="text-xs text-slate-500">Medication Reconciliation</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-5xl mx-auto px-6 py-12">
                    {/* Page Header */}
                    <div className="text-center mb-12">
                        <h2 className="text-2xl font-semibold text-slate-900 mb-3">
                            Add Patient Medications
                        </h2>
                        <p className="text-slate-500 max-w-md mx-auto">
                            Choose how you want to import medication data. You can upload documents
                            or use your phone to scan bottle labels.
                        </p>
                    </div>

                    {/* Two Path Cards */}
                    <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                        {/* Option A: Upload Files */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 hover:shadow-lg hover:border-slate-300 transition-all duration-300">
                            <div className="flex flex-col items-center text-center h-full">
                                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                                    <UploadCloud className="w-8 h-8 text-blue-600" strokeWidth={1.5} />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                                    Upload Files
                                </h3>
                                <p className="text-sm text-slate-500 mb-6">
                                    Import medication lists, prescriptions, or order sheets
                                </p>

                                {/* Combined Dropzone - clickable & droppable */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept=".pdf,.jpg,.jpeg,.png,.heic"
                                    multiple
                                />
                                <div
                                    onClick={handleDropzoneClick}
                                    onDragOver={handleDragOver}
                                    onDrop={handleDrop}
                                    className="w-full flex-1 min-h-[180px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                                        <UploadCloud className="w-6 h-6 text-blue-600" strokeWidth={1.5} />
                                    </div>
                                    <p className="text-slate-700 font-medium mb-1">
                                        Drop files here
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        or <span className="text-blue-600 underline">browse</span>
                                    </p>
                                    <p className="text-xs text-slate-400 mt-3">
                                        PDF, JPG, PNG, HEIC
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Option B: Scan with Phone */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 hover:shadow-lg hover:border-slate-300 transition-all duration-300">
                            <div className="flex flex-col items-center text-center h-full">
                                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                                    <div className="relative">
                                        <Smartphone className="w-8 h-8 text-blue-600" strokeWidth={1.5} />
                                        <QrCode className="w-4 h-4 text-blue-500 absolute -bottom-1 -right-1" strokeWidth={1.5} />
                                    </div>
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                                    Scan with Phone
                                </h3>
                                <p className="text-sm text-slate-500 mb-6">
                                    Use your phone camera to capture bottle labels
                                </p>

                                {/* Mock QR Code */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
                                    <div className="w-32 h-32 bg-slate-900 rounded-lg flex items-center justify-center relative overflow-hidden mx-auto">
                                        {/* QR Pattern mock */}
                                        <div className="absolute inset-2 grid grid-cols-7 grid-rows-7 gap-0.5">
                                            {Array.from({ length: 49 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={`${[0, 1, 2, 7, 8, 14, 4, 5, 6, 11, 12, 13, 35, 36, 37, 42, 43, 44, 46, 47, 48].includes(i)
                                                        ? 'bg-white'
                                                        : Math.random() > 0.5 ? 'bg-white' : 'bg-slate-900'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-3 text-center">
                                        Scan to open camera
                                    </p>
                                </div>

                                {/* Debug Simulate Button */}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            onClick={onSimulateScan}
                                            disabled={isScanning}
                                            className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                                        >
                                            {isScanning ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Scanning...
                                                </>
                                            ) : (
                                                <>
                                                    <ArrowRight className="w-4 h-4" />
                                                    [Simulate Mobile Scan]
                                                </>
                                            )}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Debug: Simulate a completed phone scan</p>
                                    </TooltipContent>
                                </Tooltip>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </TooltipProvider>
    );
}
