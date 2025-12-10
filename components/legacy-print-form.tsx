'use client';

import React from 'react';
import type { FinalReviewData, MedicationSession } from '@/lib/mock-data';

interface LegacyPrintFormProps {
    data: FinalReviewData;
    session: MedicationSession;
}

// Frequency to schedule mapping
const getSchedule = (freq: string) => {
    const f = freq.toUpperCase();
    return {
        morn: ['QAM', 'QD', 'BID', 'TID', 'QID', 'DAILY', 'ONCE DAILY', 'MORNING'].some(k => f.includes(k)),
        noon: ['TID', 'QID', 'NOON'].some(k => f.includes(k)),
        eve: ['QPM', 'BID', 'TID', 'QID', 'EVENING', 'TWICE'].some(k => f.includes(k)),
        bed: ['QHS', 'BEDTIME', 'AT NIGHT', 'HS'].some(k => f.includes(k)),
        prn: ['PRN', 'AS NEEDED', 'WHEN NEEDED'].some(k => f.includes(k)),
    };
};

// Infer medication purpose (AI suggestion fallback)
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
    return ''; // Leave blank if unknown
};

const TOTAL_ROWS = 20;

export function LegacyPrintForm({ data, session }: LegacyPrintFormProps) {
    const medications = data.activeMedications;
    const emptyRows = Math.max(0, TOTAL_ROWS - medications.length);

    return (
        <div className="print-form hidden print:block bg-white text-black font-sans">
            {/* Print-only styles */}
            <style jsx global>{`
                @media print {
                    @page {
                        size: letter portrait;
                        margin: 0.5in;
                    }
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .print-form {
                        display: block !important;
                    }
                }
            `}</style>

            {/* Header with Logo */}
            <div className="text-center mb-4">
                <div className="flex justify-center items-center gap-2 mb-2">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
                        <span className="text-white text-lg font-bold">M</span>
                    </div>
                    <div className="text-left">
                        <div className="font-bold text-sm">MEDISCAN</div>
                        <div className="text-[9px] text-gray-600">Home Health Care</div>
                    </div>
                </div>
                <h1 className="font-bold text-base uppercase tracking-wide">Patient Medication List</h1>
            </div>

            {/* Patient Info Section */}
            <div className="border-2 border-black text-[11px] mb-3">
                {/* Row 1: Name | Address */}
                <div className="grid grid-cols-2 border-b border-black">
                    <div className="border-r border-black p-1">
                        <span className="font-bold">Name: </span>
                        <span>{session.patientName}</span>
                    </div>
                    <div className="p-1">
                        <span className="font-bold">Address: </span>
                        <span></span>
                    </div>
                </div>
                {/* Row 2: Phone Number */}
                <div className="border-b border-black p-1">
                    <span className="font-bold">Phone Number: </span>
                    <span></span>
                </div>
                {/* Row 3: Birth Date */}
                <div className="border-b border-black p-1">
                    <span className="font-bold">Birth Date: </span>
                    <span></span>
                </div>
                {/* Row 4: Emergency Contact */}
                <div className="border-b border-black p-1">
                    <span className="font-bold">Emergency Contact Number: </span>
                    <span></span>
                </div>
                {/* Row 5: Primary Care Physician */}
                <div className="border-b border-black p-1">
                    <span className="font-bold">Primary Care Physician: </span>
                    <span></span>
                </div>
                {/* Row 6: Pharmacy */}
                <div className="p-1">
                    <span className="font-bold">Pharmacy Name/Phone Number: </span>
                    <span></span>
                </div>
            </div>

            {/* Immunization Record Section */}
            <div className="border-2 border-black text-[11px] mb-3">
                <div className="bg-gray-100 print:bg-transparent font-bold text-center p-1 border-b border-black text-[10px]">
                    IMMUNIZATION RECORD (record the month/year of last dose taken, if known)
                </div>
                <div className="grid grid-cols-3 border-b border-black">
                    <div className="border-r border-black p-1">
                        <span className="font-bold">PNEUMONIA VACCINE: </span>
                    </div>
                    <div className="border-r border-black p-1">
                        <span className="font-bold">FLU VACCINE: </span>
                    </div>
                    <div className="p-1">
                        <span className="font-bold">TETANUS: </span>
                    </div>
                </div>
                <div className="grid grid-cols-2">
                    <div className="border-r border-black p-1">
                        <span className="font-bold">Allergies: </span>
                    </div>
                    <div className="p-1">
                        <span className="font-bold">Reaction: </span>
                    </div>
                </div>
            </div>

            {/* Medication List Section */}
            <div className="border-2 border-black text-[11px]">
                {/* Section Title */}
                <div className="text-center p-2 border-b-2 border-black">
                    <div className="font-bold text-[11px] uppercase">
                        List All Medication You Are Currently Taking
                    </div>
                    <div className="text-[9px] italic">
                        Include all prescription and over-the-counter medications (example: aspirin, antacids, vitamins) and herbals (example: ginseng, gingko).
                    </div>
                    <div className="text-[9px] italic">
                        Also include medications taken only when needed (example: nitroglycerin, acetaminophen).
                    </div>
                </div>

                {/* Medication Grid */}
                <div className="grid" style={{ gridTemplateColumns: '8% 24% 8% 8% 8% 8% 8% 20% 8%' }}>
                    {/* Header Row */}
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Start<br />Date
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Medication Name,<br />Strength, Frequency,<br />Duration
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Morning
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Noon
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Evening
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Bedtime
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        As<br />needed
                    </div>
                    <div className="font-bold border-r border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Why to take? How to<br />take?
                    </div>
                    <div className="font-bold border-b-2 border-black text-center p-1 bg-gray-100 print:bg-transparent text-[10px]">
                        Stop<br />date
                    </div>

                    {/* Medication Rows */}
                    {medications.map((med, index) => {
                        const schedule = getSchedule(med.frequency);
                        const purpose = inferPurpose(med.name);
                        
                        return (
                            <React.Fragment key={med.id || index}>
                                {/* Start Date */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px]">
                                    {/* Leave blank for nurse to fill */}
                                </div>
                                {/* Medication Name */}
                                <div className="border-r border-b border-black p-1 text-left text-[10px] min-h-[24px]">
                                    <div className="font-medium">{med.name}</div>
                                    <div className="text-[9px] text-gray-700">{med.dosage} - {med.frequency}</div>
                                </div>
                                {/* Morning */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px] flex items-center justify-center">
                                    {schedule.morn && <span className="font-bold text-lg">X</span>}
                                </div>
                                {/* Noon */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px] flex items-center justify-center">
                                    {schedule.noon && <span className="font-bold text-lg">X</span>}
                                </div>
                                {/* Evening */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px] flex items-center justify-center">
                                    {schedule.eve && <span className="font-bold text-lg">X</span>}
                                </div>
                                {/* Bedtime */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px] flex items-center justify-center">
                                    {schedule.bed && <span className="font-bold text-lg">X</span>}
                                </div>
                                {/* As Needed */}
                                <div className="border-r border-b border-black p-1 text-center text-[10px] min-h-[24px] flex items-center justify-center">
                                    {schedule.prn && <span className="font-bold text-lg">X</span>}
                                </div>
                                {/* Why to take */}
                                <div className="border-r border-b border-black p-1 text-left text-[10px] min-h-[24px]">
                                    {purpose && <span className="italic text-gray-600">{purpose}</span>}
                                </div>
                                {/* Stop Date */}
                                <div className="border-b border-black p-1 text-center text-[10px] min-h-[24px]">
                                    {/* Leave blank for nurse to fill */}
                                </div>
                            </React.Fragment>
                        );
                    })}

                    {/* Empty Rows to fill page */}
                    {Array.from({ length: emptyRows }).map((_, index) => (
                        <React.Fragment key={`empty-${index}`}>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-r border-b border-black p-1 min-h-[24px]"></div>
                            <div className="border-b border-black p-1 min-h-[24px]"></div>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="mt-4 text-center text-[9px] text-gray-500">
                Generated by Mediscan · {new Date().toLocaleDateString()} · Patient ID: {session.patientId}
            </div>
        </div>
    );
}
