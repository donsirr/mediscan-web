'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Sun, Moon, Clock, Pill, Sparkles } from 'lucide-react';
import type { Medication } from '@/lib/mock-data';

interface MedicationScheduleEditorProps {
    medication: Medication;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (medication: Medication) => void;
}

// AI inference for medication purpose
const inferPurpose = (medName: string): string => {
    const name = medName.toLowerCase();
    const purposeMap: Record<string, string> = {
        'lisinopril': 'For blood pressure',
        'metoprolol': 'For heart/blood pressure',
        'amlodipine': 'For blood pressure',
        'atorvastatin': 'For cholesterol',
        'simvastatin': 'For cholesterol',
        'metformin': 'For diabetes',
        'insulin': 'For diabetes',
        'omeprazole': 'For acid reflux',
        'pantoprazole': 'For acid reflux',
        'levothyroxine': 'For thyroid',
        'gabapentin': 'For nerve pain',
        'aspirin': 'Blood thinner/pain',
        'warfarin': 'Blood thinner',
        'furosemide': 'Water pill (diuretic)',
        'lasix': 'Water pill (diuretic)',
        'hydrochlorothiazide': 'Water pill (diuretic)',
        'prednisone': 'Anti-inflammatory',
        'albuterol': 'For breathing',
        'ibuprofen': 'For pain/inflammation',
        'acetaminophen': 'For pain/fever',
        'vitamin d': 'Supplement',
        'calcium': 'Bone health',
        'multivitamin': 'Supplement',
    };

    for (const [drug, purpose] of Object.entries(purposeMap)) {
        if (name.includes(drug)) {
            return purpose;
        }
    }
    return '';
};

// Auto-detect schedule from frequency
const detectSchedule = (freq: string) => {
    const f = freq.toUpperCase();
    return {
        morning: ['QAM', 'QD', 'BID', 'TID', 'QID', 'DAILY', 'ONCE DAILY', 'MORNING', 'BREAKFAST'].some(k => f.includes(k)),
        noon: ['TID', 'QID', 'NOON', 'LUNCH'].some(k => f.includes(k)),
        evening: ['QPM', 'BID', 'TID', 'QID', 'EVENING', 'TWICE', 'DINNER', 'SUPPER'].some(k => f.includes(k)),
        bedtime: ['QHS', 'BEDTIME', 'AT NIGHT', 'HS', 'BEFORE BED'].some(k => f.includes(k)),
        asNeeded: ['PRN', 'AS NEEDED', 'WHEN NEEDED'].some(k => f.includes(k)),
    };
};

export function MedicationScheduleEditor({
    medication,
    open,
    onOpenChange,
    onSave,
}: MedicationScheduleEditorProps) {
    const [editedMed, setEditedMed] = useState<Medication>({ ...medication });
    const [aiSuggestion, setAiSuggestion] = useState<string>('');

    useEffect(() => {
        if (open) {
            // Initialize with current values or auto-detect
            const detected = detectSchedule(medication.frequency);
            setEditedMed({
                ...medication,
                scheduleMorning: medication.scheduleMorning ?? detected.morning,
                scheduleNoon: medication.scheduleNoon ?? detected.noon,
                scheduleEvening: medication.scheduleEvening ?? detected.evening,
                scheduleBedtime: medication.scheduleBedtime ?? detected.bedtime,
                scheduleAsNeeded: medication.scheduleAsNeeded ?? detected.asNeeded,
                purpose: medication.purpose ?? '',
            });
            // Get AI suggestion
            const suggestion = inferPurpose(medication.name);
            setAiSuggestion(suggestion);
        }
    }, [open, medication]);

    const handleSave = () => {
        onSave(editedMed);
        onOpenChange(false);
    };

    const applyAiSuggestion = () => {
        setEditedMed({ ...editedMed, purpose: aiSuggestion });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md bg-white">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold text-slate-900">
                        Edit Medication Details
                    </DialogTitle>
                    <DialogDescription className="text-slate-500">
                        Configure schedule and additional information for the legacy form.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 pt-4">
                    {/* Medication Info (read-only) */}
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                            <Pill className="w-4 h-4 text-blue-600" />
                            <span className="font-medium text-slate-900">{editedMed.name}</span>
                        </div>
                        <p className="text-sm text-slate-500 ml-6">
                            {editedMed.dosage} · {editedMed.frequency}
                        </p>
                    </div>

                    {/* Schedule Checkboxes */}
                    <div className="space-y-3">
                        <Label className="text-sm font-medium text-slate-700">Administration Schedule</Label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <Checkbox
                                    checked={editedMed.scheduleMorning}
                                    onCheckedChange={(checked) =>
                                        setEditedMed({ ...editedMed, scheduleMorning: checked === true })
                                    }
                                />
                                <Sun className="w-4 h-4 text-amber-500" />
                                <span className="text-sm">Morning</span>
                            </label>
                            <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <Checkbox
                                    checked={editedMed.scheduleNoon}
                                    onCheckedChange={(checked) =>
                                        setEditedMed({ ...editedMed, scheduleNoon: checked === true })
                                    }
                                />
                                <Clock className="w-4 h-4 text-orange-500" />
                                <span className="text-sm">Noon</span>
                            </label>
                            <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <Checkbox
                                    checked={editedMed.scheduleEvening}
                                    onCheckedChange={(checked) =>
                                        setEditedMed({ ...editedMed, scheduleEvening: checked === true })
                                    }
                                />
                                <Sun className="w-4 h-4 text-orange-600 rotate-180" />
                                <span className="text-sm">Evening</span>
                            </label>
                            <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <Checkbox
                                    checked={editedMed.scheduleBedtime}
                                    onCheckedChange={(checked) =>
                                        setEditedMed({ ...editedMed, scheduleBedtime: checked === true })
                                    }
                                />
                                <Moon className="w-4 h-4 text-indigo-500" />
                                <span className="text-sm">Bedtime</span>
                            </label>
                            <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer col-span-2">
                                <Checkbox
                                    checked={editedMed.scheduleAsNeeded}
                                    onCheckedChange={(checked) =>
                                        setEditedMed({ ...editedMed, scheduleAsNeeded: checked === true })
                                    }
                                />
                                <Clock className="w-4 h-4 text-slate-500" />
                                <span className="text-sm">As Needed (PRN)</span>
                            </label>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">Start Date</Label>
                            <Input
                                type="date"
                                value={editedMed.startDate || ''}
                                onChange={(e) => setEditedMed({ ...editedMed, startDate: e.target.value })}
                                className="h-9"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">Stop Date</Label>
                            <Input
                                type="date"
                                value={editedMed.stopDate || ''}
                                onChange={(e) => setEditedMed({ ...editedMed, stopDate: e.target.value })}
                                className="h-9"
                            />
                        </div>
                    </div>

                    {/* Purpose / Why to take */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium text-slate-700">Why to take? / How to take?</Label>
                        <Input
                            value={editedMed.purpose || ''}
                            onChange={(e) => setEditedMed({ ...editedMed, purpose: e.target.value })}
                            placeholder="e.g., For blood pressure, Take with food"
                            className="h-9"
                        />
                        {aiSuggestion && !editedMed.purpose && (
                            <button
                                onClick={applyAiSuggestion}
                                className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 mt-1"
                            >
                                <Sparkles className="w-3 h-3" />
                                AI Suggestion: "{aiSuggestion}"
                                <span className="text-slate-400 ml-1">· Click to apply</span>
                            </button>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            Save Changes
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
