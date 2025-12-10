'use client';

import React, { useRef, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { UploadCloud, Smartphone, QrCode, Loader2, ArrowRight, PenLine, Plus, ShoppingBag, Info } from 'lucide-react';

// Common SIG codes for medication frequency
const SIG_CODES = [
    { code: 'QD', label: 'Once daily', description: 'quaque die' },
    { code: 'BID', label: 'Twice daily', description: 'bis in die' },
    { code: 'TID', label: 'Three times daily', description: 'ter in die' },
    { code: 'QID', label: 'Four times daily', description: 'quater in die' },
    { code: 'QHS', label: 'At bedtime', description: 'quaque hora somni' },
    { code: 'AC', label: 'Before meals', description: 'ante cibum' },
    { code: 'PC', label: 'After meals', description: 'post cibum' },
    { code: 'PRN', label: 'As needed', description: 'pro re nata' },
    { code: 'Q4H', label: 'Every 4 hours', description: 'quaque 4 hora' },
    { code: 'Q6H', label: 'Every 6 hours', description: 'quaque 6 hora' },
    { code: 'Q8H', label: 'Every 8 hours', description: 'quaque 8 hora' },
    { code: 'Q12H', label: 'Every 12 hours', description: 'quaque 12 hora' },
    { code: 'QOD', label: 'Every other day', description: 'quaque altera die' },
    { code: 'QW', label: 'Once weekly', description: 'quaque week' },
];

interface AddMedicineModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSimulateScan: () => void;
    isScanning: boolean;
}

export function AddMedicineModal({
    open,
    onOpenChange,
    onSimulateScan,
    isScanning,
}: AddMedicineModalProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showManualForm, setShowManualForm] = useState(false);
    const [manualMed, setManualMed] = useState({ name: '', dosage: '', frequency: '', customFrequency: '' });
    const [useCustomFrequency, setUseCustomFrequency] = useState(false);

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
        const files = e.dataTransfer.files;
        console.log('Dropped files:', files);
    };

    const handleManualSubmit = () => {
        const frequency = useCustomFrequency ? manualMed.customFrequency : manualMed.frequency;
        console.log('Manual OTC entry:', { ...manualMed, frequency });
        setManualMed({ name: '', dosage: '', frequency: '', customFrequency: '' });
        setShowManualForm(false);
        setUseCustomFrequency(false);
        onOpenChange(false);
    };

    const resetForm = () => {
        setShowManualForm(false);
        setManualMed({ name: '', dosage: '', frequency: '', customFrequency: '' });
        setUseCustomFrequency(false);
    };

    const getSelectedSigLabel = () => {
        const sig = SIG_CODES.find(s => s.code === manualMed.frequency);
        return sig ? `${sig.code} - ${sig.label}` : '';
    };

    return (
        <Dialog open={open} onOpenChange={(newOpen) => {
            if (!newOpen) resetForm();
            onOpenChange(newOpen);
        }}>
            <DialogContent className="max-w-2xl bg-white shadow-xl border-0 p-0 gap-0">
                <DialogHeader className="px-8 pt-8 pb-6 border-b border-slate-100">
                    <DialogTitle className="text-xl font-semibold text-slate-900">
                        {showManualForm ? 'Add OTC Medication' : 'Add Medicine'}
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 mt-2">
                        {showManualForm
                            ? 'Manually enter over-the-counter medication details.'
                            : 'Import more medications to the current reconciliation session.'
                        }
                    </DialogDescription>
                </DialogHeader>

                <TooltipProvider delayDuration={300}>
                    {showManualForm ? (
                        /* Manual Entry Form */
                        <div className="p-8">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="med-name" className="text-sm font-medium text-slate-700">
                                        Medication Name
                                    </Label>
                                    <Input
                                        id="med-name"
                                        placeholder="e.g., Ibuprofen, Vitamin D3, Melatonin"
                                        value={manualMed.name}
                                        onChange={(e) => setManualMed({ ...manualMed, name: e.target.value })}
                                        className="h-11"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="med-dosage" className="text-sm font-medium text-slate-700">
                                        Dosage
                                    </Label>
                                    <Input
                                        id="med-dosage"
                                        placeholder="e.g., 200mg, 1000 IU, 5ml"
                                        value={manualMed.dosage}
                                        onChange={(e) => setManualMed({ ...manualMed, dosage: e.target.value })}
                                        className="h-11"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-sm font-medium text-slate-700">
                                            Frequency (SIG Code)
                                        </Label>
                                        <button
                                            type="button"
                                            onClick={() => setUseCustomFrequency(!useCustomFrequency)}
                                            className="text-xs text-blue-600 hover:underline"
                                        >
                                            {useCustomFrequency ? 'Use SIG code' : 'Enter custom'}
                                        </button>
                                    </div>

                                    {useCustomFrequency ? (
                                        <Input
                                            placeholder="e.g., Every morning with breakfast"
                                            value={manualMed.customFrequency}
                                            onChange={(e) => setManualMed({ ...manualMed, customFrequency: e.target.value })}
                                            className="h-11"
                                        />
                                    ) : (
                                        <Select
                                            value={manualMed.frequency}
                                            onValueChange={(value) => setManualMed({ ...manualMed, frequency: value })}
                                        >
                                            <SelectTrigger className="h-11">
                                                <SelectValue placeholder="Select frequency..." />
                                            </SelectTrigger>
                                            <SelectContent className="z-[200] max-h-[300px]" position="popper" sideOffset={4}>
                                                {SIG_CODES.map((sig) => (
                                                    <SelectItem key={sig.code} value={sig.code} className="cursor-pointer">
                                                        <span className="font-mono text-blue-600 font-medium mr-2">{sig.code}</span>
                                                        <span className="text-slate-600">{sig.label}</span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}

                                    {/* SIG code info hint */}
                                    {!useCustomFrequency && manualMed.frequency && (
                                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                            <Info className="w-3 h-3" />
                                            <span className="italic">
                                                {SIG_CODES.find(s => s.code === manualMed.frequency)?.description}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mt-8">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowManualForm(false)}
                                    className="flex-1"
                                >
                                    Back
                                </Button>
                                <Button
                                    onClick={handleManualSubmit}
                                    disabled={!manualMed.name || !manualMed.dosage || (!manualMed.frequency && !manualMed.customFrequency)}
                                    className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Medication
                                </Button>
                            </div>
                        </div>
                    ) : (
                        /* Main Options Grid */
                        <>
                            <div className="grid grid-cols-2 gap-0">
                                {/* Option A: Upload Files */}
                                <div className="p-6 border-r border-slate-100">
                                    <div className="flex flex-col items-center text-center h-full">
                                        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                                            <UploadCloud className="w-7 h-7 text-blue-600" strokeWidth={1.5} />
                                        </div>
                                        <h3 className="text-base font-medium text-slate-900 mb-1">
                                            Upload Files
                                        </h3>
                                        <p className="text-sm text-slate-500 mb-4">
                                            Import from your computer
                                        </p>

                                        {/* Unified Dropzone */}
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
                                            className="w-full flex-1 min-h-[120px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
                                        >
                                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-2 group-hover:bg-blue-200 transition-colors">
                                                <UploadCloud className="w-5 h-5 text-blue-600" strokeWidth={1.5} />
                                            </div>
                                            <p className="text-slate-700 font-medium text-sm mb-0.5">
                                                Drop files here
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                or <span className="text-blue-600 underline">browse</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Option B: Scan with Phone */}
                                <div className="p-6 bg-slate-50/50">
                                    <div className="flex flex-col items-center text-center h-full">
                                        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                                            <div className="relative">
                                                <Smartphone className="w-7 h-7 text-blue-600" strokeWidth={1.5} />
                                                <QrCode className="w-3.5 h-3.5 text-blue-500 absolute -bottom-0.5 -right-0.5" strokeWidth={1.5} />
                                            </div>
                                        </div>
                                        <h3 className="text-base font-medium text-slate-900 mb-1">
                                            Scan with Phone
                                        </h3>
                                        <p className="text-sm text-slate-500 mb-4">
                                            Quick capture with camera
                                        </p>

                                        {/* Mock QR Code */}
                                        <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 mb-4">
                                            <div className="w-20 h-20 bg-slate-900 rounded flex items-center justify-center relative overflow-hidden">
                                                <div className="absolute inset-1.5 grid grid-cols-6 grid-rows-6 gap-0.5">
                                                    {Array.from({ length: 36 }).map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className={`${[0, 1, 2, 6, 7, 12, 4, 5, 10, 11, 24, 25, 30, 31, 32, 35].includes(i)
                                                                ? 'bg-white'
                                                                : Math.random() > 0.5 ? 'bg-white' : 'bg-slate-900'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Simulate Button */}
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    onClick={onSimulateScan}
                                                    disabled={isScanning}
                                                    size="sm"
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
                                                            [Simulate Scan]
                                                        </>
                                                    )}
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Debug: Simulate a completed scan</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                </div>
                            </div>

                            {/* OTC Manual Entry Option */}
                            <div className="px-6 pb-6 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => setShowManualForm(true)}
                                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                                        <ShoppingBag className="w-6 h-6 text-amber-600" strokeWidth={1.5} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <h4 className="font-medium text-slate-900">Over-the-Counter (OTC)</h4>
                                        <p className="text-sm text-slate-500">Manually enter vitamins, supplements, or OTC meds</p>
                                    </div>
                                    <PenLine className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                </button>
                            </div>
                        </>
                    )}
                </TooltipProvider>
            </DialogContent>
        </Dialog>
    );
}
