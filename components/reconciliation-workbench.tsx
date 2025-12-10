'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    ChevronRight,
    Save,
    ZoomIn,
    ZoomOut,
    RotateCw,
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    Image,
    Plus,
    Pill,
    User,
    FileText,
    Activity,
    Clock,
    TrendingUp,
} from 'lucide-react';
import { ConflictCard } from './conflict-card';
import { AddMedicineModal } from './add-medicine-modal';
import { PatientInfoEditor } from './patient-info-editor';
import { MedicationScheduleEditor } from './medication-schedule-editor';
import type { MedicationSession, Medication } from '@/lib/mock-data';

interface ReconciliationWorkbenchProps {
    session: MedicationSession;
    onUpdateSession: (session: MedicationSession) => void;
    onComplete: () => void;
    onAddMedicine: () => void;
    isAddingMedicine: boolean;
    onAddMedicineModalClose: () => void;
}

export function ReconciliationWorkbench({
    session,
    onUpdateSession,
    onComplete,
    onAddMedicine,
    isAddingMedicine,
    onAddMedicineModalClose,
}: ReconciliationWorkbenchProps) {
    const [verifiedExpanded, setVerifiedExpanded] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
    const [activeTab, setActiveTab] = useState<'document' | 'patient'>('patient');

    const unresolvedCount = session.conflicts.filter((c) => !c.resolved).length;
    const resolvedCount = session.conflicts.filter((c) => c.resolved).length;
    const allResolved = unresolvedCount === 0;
    const totalMedications = session.conflicts.length + session.verified.length;

    const handleResolveConflict = (
        conflictId: string,
        resolution: 'keep_order' | 'keep_bottle' | undefined
    ) => {
        const updatedConflicts = session.conflicts.map((conflict) =>
            conflict.id === conflictId
                ? { ...conflict, resolved: resolution !== undefined, resolution }
                : conflict
        );
        onUpdateSession({ ...session, conflicts: updatedConflicts });
    };

    const handleSimulateScan = () => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            onAddMedicineModalClose();
        }, 1500);
    };

    const handleUpdateMedication = (updatedMed: Medication) => {
        // Update in verified items
        const updatedVerified = session.verified.map((item) =>
            item.medication.id === updatedMed.id
                ? { ...item, medication: updatedMed }
                : item
        );
        // Update in conflicts (both ordered and scanned)
        const updatedConflicts = session.conflicts.map((conflict) => {
            if (conflict.ordered?.id === updatedMed.id) {
                return { ...conflict, ordered: updatedMed };
            }
            if (conflict.scanned?.id === updatedMed.id) {
                return { ...conflict, scanned: { ...conflict.scanned, ...updatedMed } };
            }
            return conflict;
        });
        onUpdateSession({ ...session, verified: updatedVerified, conflicts: updatedConflicts });
        setEditingMedication(null);
    };

    return (
        <TooltipProvider delayDuration={300}>
            <div className="min-h-screen bg-slate-100">
                {/* Top Navigation Bar */}
                <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                    <div className="px-6 py-3 flex items-center justify-between">
                        {/* Left: Logo + Nav */}
                        <div className="flex items-center gap-6">
                            {/* Logo */}
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-sm">
                                    <Pill className="w-4 h-4 text-white" strokeWidth={1.5} />
                                </div>
                                <span className="font-bold text-slate-900">Mediscan</span>
                            </div>

                            {/* Breadcrumb */}
                            <nav className="flex items-center gap-2 text-sm">
                                <span className="text-slate-400">Dashboard</span>
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                                <span className="text-slate-700 font-medium">Reconciliation</span>
                            </nav>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-3">
                            {/* Patient Badge */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 cursor-help border border-slate-200">
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                                            <User className="w-3.5 h-3.5 text-white" />
                                        </div>
                                        <div className="text-sm">
                                            <span className="font-medium text-slate-900">{session.patientName}</span>
                                        </div>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="max-w-xs">
                                    <div className="space-y-1.5 text-sm">
                                        <div className="flex justify-between gap-4">
                                            <span className="text-slate-400">Patient ID:</span>
                                            <span className="font-medium">{session.patientId}</span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-slate-400">Admission:</span>
                                            <span className="font-medium">{session.admissionDate}</span>
                                        </div>
                                        {session.facility && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-slate-400">Facility:</span>
                                                <span className="font-medium">{session.facility}</span>
                                            </div>
                                        )}
                                    </div>
                                </TooltipContent>
                            </Tooltip>

                            <div className="w-px h-8 bg-slate-200" />

                            {/* Add Medicine Button */}
                            <Button
                                variant="outline"
                                onClick={onAddMedicine}
                                size="sm"
                                className="gap-2 border-slate-200"
                            >
                                <Plus className="w-4 h-4" />
                                Add Medicine
                            </Button>

                            {/* Save Button */}
                            <Button
                                onClick={onComplete}
                                disabled={!allResolved}
                                size="sm"
                                className={`gap-2 ${allResolved
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                    }`}
                            >
                                <Save className="w-4 h-4" />
                                Complete Review
                            </Button>
                        </div>
                    </div>
                </header>

                {/* Main Dashboard Content */}
                <main className="p-6">
                    {/* Stats Cards Row */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        {/* Total Medications */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                                    <Pill className="w-5 h-5 text-blue-600" />
                                </div>
                                <TrendingUp className="w-4 h-4 text-emerald-500" />
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{totalMedications}</p>
                            <p className="text-sm text-slate-500">Total Medications</p>
                        </div>

                        {/* Needs Review */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center">
                                    <AlertCircle className="w-5 h-5 text-rose-500" />
                                </div>
                                {unresolvedCount > 0 && (
                                    <span className="text-xs bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-medium">
                                        Action Needed
                                    </span>
                                )}
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{unresolvedCount}</p>
                            <p className="text-sm text-slate-500">Needs Review</p>
                        </div>

                        {/* Resolved */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{resolvedCount + session.verified.length}</p>
                            <p className="text-sm text-slate-500">Verified</p>
                        </div>

                        {/* Session Info */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                                    <Clock className="w-5 h-5 text-slate-600" />
                                </div>
                            </div>
                            <p className="text-sm font-medium text-slate-900">{session.admissionDate}</p>
                            <p className="text-sm text-slate-500">Admission Date</p>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-12 gap-6">
                        {/* Left Panel: Patient Info / Document Viewer */}
                        <div className="col-span-5">
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                {/* Tab Header */}
                                <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setActiveTab('patient')}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'patient'
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="flex items-center gap-1.5">
                                                <User className="w-4 h-4" />
                                                Patient Info
                                            </div>
                                        </button>
                                        <button
                                            onClick={() => setActiveTab('document')}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'document'
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="flex items-center gap-1.5">
                                                <FileText className="w-4 h-4" />
                                                Document
                                            </div>
                                        </button>
                                    </div>
                                    {activeTab === 'document' && (
                                        <div className="flex items-center gap-1">
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <ZoomIn className="w-4 h-4 text-slate-500" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent><p>Zoom In</p></TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <ZoomOut className="w-4 h-4 text-slate-500" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent><p>Zoom Out</p></TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <RotateCw className="w-4 h-4 text-slate-500" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent><p>Rotate 90°</p></TooltipContent>
                                            </Tooltip>
                                        </div>
                                    )}
                                </div>

                                {/* Tab Content */}
                                {activeTab === 'patient' ? (
                                    <div className="p-4 max-h-[500px] overflow-y-auto">
                                        <PatientInfoEditor
                                            session={session}
                                            onUpdateSession={onUpdateSession}
                                        />
                                    </div>
                                ) : (
                                    <div className="relative h-[500px] bg-gradient-to-br from-slate-50 to-slate-100">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="w-20 h-20 rounded-2xl bg-slate-200/50 flex items-center justify-center mx-auto mb-4">
                                                    <Image className="w-10 h-10 text-slate-300" strokeWidth={1} />
                                                </div>
                                                <p className="text-slate-400 text-sm font-medium">Document Preview</p>
                                                <p className="text-slate-300 text-xs mt-1">Medication order sheet</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Panel: Medication List */}
                        <div className="col-span-7 space-y-6">
                            {/* Conflicts Section */}
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                                            <AlertCircle className="w-4 h-4 text-rose-500" />
                                        </div>
                                        <div>
                                            <h2 className="font-semibold text-slate-900">Needs Review</h2>
                                            <p className="text-xs text-slate-500">{unresolvedCount} items require your attention</p>
                                        </div>
                                    </div>
                                    {allResolved && (
                                        <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" />
                                            All resolved
                                        </span>
                                    )}
                                </div>
                                <div className="p-5">
                                    {session.conflicts.length === 0 ? (
                                        <div className="text-center py-8 text-slate-400">
                                            <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                                            <p>No conflicts found</p>
                                        </div>
                                    ) : (
                                        session.conflicts.map((conflict) => (
                                            <ConflictCard
                                                key={conflict.id}
                                                conflict={conflict}
                                                onResolve={handleResolveConflict}
                                            />
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Verified Section */}
                            <Collapsible open={verifiedExpanded} onOpenChange={setVerifiedExpanded}>
                                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                    <CollapsibleTrigger className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                            </div>
                                            <div className="text-left">
                                                <h2 className="font-semibold text-slate-900">Verified Matches</h2>
                                                <p className="text-xs text-slate-500">{session.verified.length} medications matched automatically</p>
                                            </div>
                                        </div>
                                        <ChevronDown
                                            className={`w-5 h-5 text-slate-400 transition-transform ${verifiedExpanded ? 'rotate-180' : ''}`}
                                        />
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <div className="px-5 pb-5 border-t border-slate-100 pt-4">
                                            <div className="space-y-2">
                                                {session.verified.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-slate-900 text-sm">
                                                                {item.medication.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {item.medication.dosage} · {item.medication.frequency}
                                                            </p>
                                                        </div>
                                                        <Tooltip>
                                                            <TooltipTrigger>
                                                                <div className="flex items-center gap-1.5 text-emerald-600">
                                                                    <CheckCircle2 className="w-4 h-4" />
                                                                    <span className="text-xs font-medium">{Math.round(item.matchConfidence * 100)}%</span>
                                                                </div>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Match confidence: {Math.round(item.matchConfidence * 100)}%</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </CollapsibleContent>
                                </div>
                            </Collapsible>
                        </div>
                    </div>
                </main>
            </div>

            {/* Add Medicine Modal */}
            <AddMedicineModal
                open={isAddingMedicine}
                onOpenChange={onAddMedicineModalClose}
                onSimulateScan={handleSimulateScan}
                isScanning={isScanning}
            />

            {/* Medication Schedule Editor */}
            {editingMedication && (
                <MedicationScheduleEditor
                    medication={editingMedication}
                    open={!!editingMedication}
                    onOpenChange={(open) => !open && setEditingMedication(null)}
                    onSave={handleUpdateMedication}
                />
            )}
        </TooltipProvider>
    );
}
