'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    ShieldCheck,
    Download,
    ClipboardCopy,
    CheckCircle2,
    MinusCircle,
    ArrowRight,
    AlertCircle,
    RefreshCw,
    User,
    Printer,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LegacyPrintForm } from './legacy-print-form';
import type { FinalReviewData, MedicationSession, ConflictItem } from '@/lib/mock-data';

interface FinalReviewProps {
    data: FinalReviewData;
    session: MedicationSession;
    onReset: () => void;
}

export function FinalReview({ data, session, onReset }: FinalReviewProps) {
    const handleCopyToClipboard = async () => {
        const changesText = session.conflicts
            .filter(c => c.resolved)
            .map(c => {
                if (c.type === 'dosage_mismatch' && c.ordered && c.scanned) {
                    return `• ${c.ordered.name}: ${c.resolution === 'keep_order' ? c.ordered.dosage : c.scanned.dosage} (was ${c.resolution === 'keep_order' ? c.scanned.dosage : c.ordered.dosage})`;
                }
                if (c.type === 'missing' && c.ordered) {
                    return `• ${c.ordered.name}: Confirmed on order`;
                }
                if (c.type === 'new' && c.scanned) {
                    return `• ${c.scanned.name}: Added from bottle scan`;
                }
                return '';
            })
            .filter(Boolean);

        const text = [
            'MEDICATION RECONCILIATION SUMMARY',
            `Patient: ${session.patientName}`,
            `Patient ID: ${session.patientId}`,
            `Admission Date: ${session.admissionDate}`,
            `Facility: ${session.facility || 'N/A'}`,
            `Reconciliation Date: ${data.reconciliationDate}`,
            '',
            'CHANGES MADE:',
            ...changesText,
            '',
            'ACTIVE MEDICATIONS:',
            ...data.activeMedications.map(
                (m) => `• ${m.name} ${m.dosage} - ${m.frequency}`
            ),
            '',
            'DISCONTINUED:',
            ...data.discontinuedMedications.map((m) => `• ${m.name} ${m.dosage}`),
        ].join('\n');

        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
    };

    const handleExportPDF = () => {
        // Create PDF document
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        let yPos = 20;

        // Header
        doc.setFontSize(20);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text('Medication Reconciliation Summary', 14, yPos);
        yPos += 10;

        // Status badge - using ASCII since jsPDF doesn't support unicode well
        doc.setFontSize(10);
        doc.setTextColor(4, 120, 87); // emerald-700
        doc.text('[COMPLETED]', 14, yPos);
        yPos += 15;

        // Patient info
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // slate-500
        const patientInfo = [
            `Patient: ${session.patientName}`,
            `Patient ID: ${session.patientId}`,
            `Admission Date: ${session.admissionDate}`,
            `Facility: ${session.facility || 'N/A'}`,
            `Reconciliation Date: ${data.reconciliationDate}`,
        ];
        patientInfo.forEach(info => {
            doc.text(info, 14, yPos);
            yPos += 5;
        });
        yPos += 10;

        // Changes Made section
        const resolvedConflicts = session.conflicts.filter(c => c.resolved);
        if (resolvedConflicts.length > 0) {
            doc.setFontSize(12);
            doc.setTextColor(51, 65, 85); // slate-700
            doc.text(`Changes Made (${resolvedConflicts.length})`, 14, yPos);
            yPos += 5;

            const changesData = resolvedConflicts
                .map(c => {
                    const change = getChangeDescription(c);
                    if (!change) return null;
                    return [change.type, change.from, change.to];
                })
                .filter(Boolean) as string[][];

            autoTable(doc, {
                startY: yPos,
                head: [['Type', 'From', 'To']],
                body: changesData,
                theme: 'striped',
                headStyles: { fillColor: [59, 130, 246], textColor: 255 },
                styles: { fontSize: 9 },
                margin: { left: 14, right: 14 },
            });

            yPos = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
        }

        // Active Medications section
        doc.setFontSize(12);
        doc.setTextColor(51, 65, 85);
        doc.text(`Active Medications (${data.activeMedications.length})`, 14, yPos);
        yPos += 5;

        const activeMedsData = data.activeMedications.map(m => [
            m.name,
            m.dosage,
            m.frequency,
            m.route,
        ]);

        autoTable(doc, {
            startY: yPos,
            head: [['Medication', 'Dosage', 'Frequency', 'Route']],
            body: activeMedsData,
            theme: 'striped',
            headStyles: { fillColor: [16, 185, 129], textColor: 255 }, // emerald-500
            styles: { fontSize: 9 },
            margin: { left: 14, right: 14 },
        });

        yPos = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;

        // Discontinued Medications section
        if (data.discontinuedMedications.length > 0) {
            doc.setFontSize(12);
            doc.setTextColor(51, 65, 85);
            doc.text(`Discontinued (${data.discontinuedMedications.length})`, 14, yPos);
            yPos += 5;

            const discontinuedData = data.discontinuedMedications.map(m => [
                m.name,
                m.dosage,
                m.frequency,
            ]);

            autoTable(doc, {
                startY: yPos,
                head: [['Medication', 'Dosage', 'Frequency']],
                body: discontinuedData,
                theme: 'striped',
                headStyles: { fillColor: [148, 163, 184], textColor: 255 }, // slate-400
                styles: { fontSize: 9, textColor: [148, 163, 184] },
                margin: { left: 14, right: 14 },
            });
        }

        // Footer
        const footerY = doc.internal.pageSize.getHeight() - 10;
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Generated by Mediscan · ${new Date().toLocaleString()}`, pageWidth / 2, footerY, { align: 'center' });

        // Download the PDF
        const fileName = `MedReconciliation_${session.patientName.replace(/\s+/g, '_')}_${data.reconciliationDate.replace(/\//g, '-')}.pdf`;
        doc.save(fileName);
    };

    // Get change description for a conflict
    const getChangeDescription = (conflict: ConflictItem): { from: string; to: string; type: string } | null => {
        if (!conflict.resolved) return null;

        if (conflict.type === 'dosage_mismatch' && conflict.ordered && conflict.scanned) {
            if (conflict.resolution === 'keep_order') {
                return {
                    from: `${conflict.scanned.name} ${conflict.scanned.dosage}`,
                    to: `${conflict.ordered.name} ${conflict.ordered.dosage}`,
                    type: 'Dosage corrected',
                };
            } else {
                return {
                    from: `${conflict.ordered.name} ${conflict.ordered.dosage}`,
                    to: `${conflict.scanned.name} ${conflict.scanned.dosage}`,
                    type: 'Updated to bottle',
                };
            }
        }

        if (conflict.type === 'missing' && conflict.ordered) {
            return {
                from: 'Not found in scan',
                to: `${conflict.ordered.name} ${conflict.ordered.dosage}`,
                type: 'Confirmed from order',
            };
        }

        if (conflict.type === 'new' && conflict.scanned) {
            return {
                from: 'Not on order',
                to: `${conflict.scanned.name} ${conflict.scanned.dosage}`,
                type: 'Added from scan',
            };
        }

        return null;
    };

    const resolvedConflicts = session.conflicts.filter(c => c.resolved);

    return (
        <TooltipProvider delayDuration={300}>
            <div className="min-h-screen bg-slate-50 py-12 print:hidden">
                <div className="paper-container">
                    {/* Success Header */}
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
                            <ShieldCheck className="w-10 h-10 text-emerald-600" strokeWidth={1.5} />
                        </div>
                        <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                            Reconciliation Complete
                        </h1>

                        {/* Patient Info with Tooltip */}
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="inline-flex items-center gap-2 bg-slate-100 rounded-lg px-4 py-2 cursor-help mt-2">
                                    <User className="w-4 h-4 text-slate-500" />
                                    <span className="text-slate-700 font-medium">{session.patientName}</span>
                                    <span className="text-slate-400">·</span>
                                    <span className="text-slate-500">{data.reconciliationDate}</span>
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
                                    <div className="flex justify-between gap-4">
                                        <span className="text-slate-400">Reconciled:</span>
                                        <span className="font-medium">{data.reconciliationDate}</span>
                                    </div>
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </div>

                    {/* Changes Made Section */}
                    {resolvedConflicts.length > 0 && (
                        <div className="mb-8">
                            <div className="flex items-center gap-2 mb-4">
                                <RefreshCw className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Changes Made ({resolvedConflicts.length})
                                </h2>
                            </div>
                            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4 space-y-3">
                                {resolvedConflicts.map((conflict) => {
                                    const change = getChangeDescription(conflict);
                                    if (!change) return null;
                                    return (
                                        <div
                                            key={conflict.id}
                                            className="flex items-center gap-3 bg-white rounded-lg p-3 border border-blue-100"
                                        >
                                            <div className="flex-shrink-0">
                                                <AlertCircle className="w-4 h-4 text-blue-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-blue-600 mb-1">
                                                    {change.type}
                                                </p>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span className="text-slate-400 line-through truncate">
                                                        {change.from}
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                                                    <span className="text-slate-900 font-medium truncate">
                                                        {change.to}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Active Medications */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <h2 className="text-lg font-semibold text-slate-900">
                                Active Medications ({data.activeMedications.length})
                            </h2>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-200">
                                    <TableHead className="text-slate-500">Medication</TableHead>
                                    <TableHead className="text-slate-500">Dosage</TableHead>
                                    <TableHead className="text-slate-500">Frequency</TableHead>
                                    <TableHead className="text-slate-500">Route</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.activeMedications.map((med) => (
                                    <TableRow key={med.id} className="border-slate-100">
                                        <TableCell className="font-medium text-slate-900">
                                            {med.name}
                                        </TableCell>
                                        <TableCell className="text-slate-600">{med.dosage}</TableCell>
                                        <TableCell className="text-slate-600">{med.frequency}</TableCell>
                                        <TableCell className="text-slate-600">{med.route}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Discontinued Medications */}
                    {data.discontinuedMedications.length > 0 && (
                        <div className="mb-10">
                            <div className="flex items-center gap-2 mb-4">
                                <MinusCircle className="w-5 h-5 text-slate-400" />
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Discontinued ({data.discontinuedMedications.length})
                                </h2>
                            </div>
                            <Table>
                                <TableBody>
                                    {data.discontinuedMedications.map((med) => (
                                        <TableRow key={med.id} className="border-slate-100">
                                            <TableCell className="text-slate-400 line-through">
                                                {med.name}
                                            </TableCell>
                                            <TableCell className="text-slate-400 line-through">
                                                {med.dosage}
                                            </TableCell>
                                            <TableCell className="text-slate-400 line-through">
                                                {med.frequency}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex items-center justify-center gap-4 pt-6 border-t border-slate-100">
                        <Button
                            onClick={handleExportPDF}
                            className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            <Download className="w-4 h-4" />
                            Export PDF
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => window.print()}
                            className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-100"
                        >
                            <Printer className="w-4 h-4" />
                            Print Legacy Form
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleCopyToClipboard}
                            className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-100"
                        >
                            <ClipboardCopy className="w-4 h-4" />
                            Copy to Clipboard
                        </Button>
                    </div>

                    {/* Start New */}
                    <div className="mt-8 text-center">
                        <button
                            onClick={onReset}
                            className="text-sm text-slate-500 hover:text-slate-700 underline"
                        >
                            Start New Reconciliation
                        </button>
                    </div>
                </div>
            </div>
            {/* Legacy Print Form - only visible when printing */}
            <LegacyPrintForm data={data} session={session} />
        </TooltipProvider>
    );
}
