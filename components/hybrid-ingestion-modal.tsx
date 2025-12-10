'use client';

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, Smartphone, QrCode, Loader2 } from 'lucide-react';

interface HybridIngestionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSimulateScan: () => void;
    isScanning: boolean;
}

export function HybridIngestionModal({
    open,
    onOpenChange,
    onSimulateScan,
    isScanning,
}: HybridIngestionModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl bg-white shadow-xl border-0 p-0 gap-0">
                <DialogHeader className="px-8 pt-8 pb-6 border-b border-slate-100">
                    <DialogTitle className="text-2xl font-semibold text-slate-900">
                        Add Patient Medications
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 mt-2">
                        Choose how you want to import data.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-0">
                    {/* Option A: Upload Files */}
                    <div className="p-8 border-r border-slate-100">
                        <div className="flex flex-col items-center text-center h-full">
                            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                                <UploadCloud className="w-8 h-8 text-blue-600" strokeWidth={1.5} />
                            </div>
                            <h3 className="text-lg font-medium text-slate-900 mb-2">
                                Upload Files
                            </h3>
                            <p className="text-sm text-slate-500 mb-6">
                                Import documents from your computer
                            </p>

                            {/* Dropzone */}
                            <div className="dropzone flex-1 w-full flex flex-col items-center justify-center min-h-[180px]">
                                <UploadCloud className="w-10 h-10 text-slate-400 mb-3" strokeWidth={1.5} />
                                <p className="text-slate-600 font-medium mb-1">
                                    Drag PDF or Images here
                                </p>
                                <p className="text-sm text-slate-400">
                                    or click to browse
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Option B: Scan with Phone */}
                    <div className="p-8 bg-slate-50/50">
                        <div className="flex flex-col items-center text-center h-full">
                            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                                <div className="relative">
                                    <Smartphone className="w-8 h-8 text-blue-600" strokeWidth={1.5} />
                                    <QrCode className="w-4 h-4 text-blue-500 absolute -bottom-1 -right-1" strokeWidth={1.5} />
                                </div>
                            </div>
                            <h3 className="text-lg font-medium text-slate-900 mb-2">
                                Scan with Phone
                            </h3>
                            <p className="text-sm text-slate-500 mb-6">
                                Use your phone camera for quick capture
                            </p>

                            {/* Mock QR Code */}
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6">
                                <div className="w-40 h-40 bg-slate-900 rounded-lg flex items-center justify-center relative overflow-hidden">
                                    {/* QR Pattern mock */}
                                    <div className="absolute inset-2 grid grid-cols-7 grid-rows-7 gap-0.5">
                                        {Array.from({ length: 49 }).map((_, i) => (
                                            <div
                                                key={i}
                                                className={`${Math.random() > 0.4 ? 'bg-white' : 'bg-slate-900'
                                                    } ${
                                                    // Corner position indicators
                                                    (i < 3 || (i >= 7 && i < 10) || (i >= 14 && i < 17)) ||
                                                        (i >= 4 && i < 7) || (i >= 11 && i < 14) ||
                                                        (i >= 35 && i < 38) || (i >= 42 && i < 45) || (i >= 46 && i < 49)
                                                        ? 'bg-white'
                                                        : ''
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <p className="text-sm text-slate-500 mb-4">
                                Scan to use your phone camera
                            </p>

                            {/* Debug Simulate Button */}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onSimulateScan}
                                disabled={isScanning}
                                className="text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-700"
                            >
                                {isScanning ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Scanning...
                                    </>
                                ) : (
                                    '[Simulate Mobile Scan]'
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
