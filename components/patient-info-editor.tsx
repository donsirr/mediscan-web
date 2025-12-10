'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ChevronDown, User, Syringe, AlertTriangle, Plus, X } from 'lucide-react';
import type { MedicationSession, PatientInfo, ImmunizationRecord, AllergyInfo } from '@/lib/mock-data';

interface PatientInfoEditorProps {
    session: MedicationSession;
    onUpdateSession: (session: MedicationSession) => void;
}

export function PatientInfoEditor({ session, onUpdateSession }: PatientInfoEditorProps) {
    const [patientOpen, setPatientOpen] = useState(true);
    const [immunizationsOpen, setImmunizationsOpen] = useState(false);
    const [allergiesOpen, setAllergiesOpen] = useState(false);
    const [newAllergen, setNewAllergen] = useState('');
    const [newReaction, setNewReaction] = useState('');

    const patientInfo = session.patientInfo || {
        name: session.patientName,
        address: '',
        phoneNumber: '',
        birthDate: '',
        emergencyContact: '',
        primaryPhysician: '',
        pharmacyInfo: '',
    };

    const immunizations = session.immunizations || {
        pneumoniaVaccine: '',
        fluVaccine: '',
        tetanusVaccine: '',
    };

    const allergies = session.allergies || [];

    const updatePatientInfo = (field: keyof PatientInfo, value: string) => {
        onUpdateSession({
            ...session,
            patientInfo: { ...patientInfo, [field]: value },
            patientName: field === 'name' ? value : session.patientName,
        });
    };

    const updateImmunizations = (field: keyof ImmunizationRecord, value: string) => {
        onUpdateSession({
            ...session,
            immunizations: { ...immunizations, [field]: value },
        });
    };

    const addAllergy = () => {
        if (newAllergen.trim()) {
            onUpdateSession({
                ...session,
                allergies: [...allergies, { allergen: newAllergen.trim(), reaction: newReaction.trim() }],
            });
            setNewAllergen('');
            setNewReaction('');
        }
    };

    const removeAllergy = (index: number) => {
        onUpdateSession({
            ...session,
            allergies: allergies.filter((_, i) => i !== index),
        });
    };

    return (
        <div className="space-y-3">
            {/* Patient Demographics */}
            <Collapsible open={patientOpen} onOpenChange={setPatientOpen}>
                <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-sm text-slate-700">Patient Info</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${patientOpen ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3 px-1">
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2">
                                <Label className="text-xs text-slate-500">Full Name</Label>
                                <Input
                                    value={patientInfo.name}
                                    onChange={(e) => updatePatientInfo('name', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="Patient name"
                                />
                            </div>
                            <div className="col-span-2">
                                <Label className="text-xs text-slate-500">Address</Label>
                                <Input
                                    value={patientInfo.address || ''}
                                    onChange={(e) => updatePatientInfo('address', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="Street address"
                                />
                            </div>
                            <div>
                                <Label className="text-xs text-slate-500">Phone</Label>
                                <Input
                                    value={patientInfo.phoneNumber || ''}
                                    onChange={(e) => updatePatientInfo('phoneNumber', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="(555) 555-5555"
                                />
                            </div>
                            <div>
                                <Label className="text-xs text-slate-500">Birth Date</Label>
                                <Input
                                    type="date"
                                    value={patientInfo.birthDate || ''}
                                    onChange={(e) => updatePatientInfo('birthDate', e.target.value)}
                                    className="h-8 text-sm"
                                />
                            </div>
                            <div className="col-span-2">
                                <Label className="text-xs text-slate-500">Emergency Contact</Label>
                                <Input
                                    value={patientInfo.emergencyContact || ''}
                                    onChange={(e) => updatePatientInfo('emergencyContact', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="Name and phone number"
                                />
                            </div>
                            <div className="col-span-2">
                                <Label className="text-xs text-slate-500">Primary Care Physician</Label>
                                <Input
                                    value={patientInfo.primaryPhysician || ''}
                                    onChange={(e) => updatePatientInfo('primaryPhysician', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="Dr. Name"
                                />
                            </div>
                            <div className="col-span-2">
                                <Label className="text-xs text-slate-500">Pharmacy</Label>
                                <Input
                                    value={patientInfo.pharmacyInfo || ''}
                                    onChange={(e) => updatePatientInfo('pharmacyInfo', e.target.value)}
                                    className="h-8 text-sm"
                                    placeholder="Pharmacy name and phone"
                                />
                            </div>
                        </div>
                    </div>
                </CollapsibleContent>
            </Collapsible>

            {/* Immunizations */}
            <Collapsible open={immunizationsOpen} onOpenChange={setImmunizationsOpen}>
                <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-2">
                        <Syringe className="w-4 h-4 text-emerald-600" />
                        <span className="font-medium text-sm text-slate-700">Immunizations</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${immunizationsOpen ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3 px-1">
                    <div className="space-y-3">
                        <div>
                            <Label className="text-xs text-slate-500">Pneumonia Vaccine</Label>
                            <Input
                                value={immunizations.pneumoniaVaccine || ''}
                                onChange={(e) => updateImmunizations('pneumoniaVaccine', e.target.value)}
                                className="h-8 text-sm"
                                placeholder="MM/YYYY"
                            />
                        </div>
                        <div>
                            <Label className="text-xs text-slate-500">Flu Vaccine</Label>
                            <Input
                                value={immunizations.fluVaccine || ''}
                                onChange={(e) => updateImmunizations('fluVaccine', e.target.value)}
                                className="h-8 text-sm"
                                placeholder="MM/YYYY"
                            />
                        </div>
                        <div>
                            <Label className="text-xs text-slate-500">Tetanus Vaccine</Label>
                            <Input
                                value={immunizations.tetanusVaccine || ''}
                                onChange={(e) => updateImmunizations('tetanusVaccine', e.target.value)}
                                className="h-8 text-sm"
                                placeholder="MM/YYYY"
                            />
                        </div>
                    </div>
                </CollapsibleContent>
            </Collapsible>

            {/* Allergies */}
            <Collapsible open={allergiesOpen} onOpenChange={setAllergiesOpen}>
                <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        <span className="font-medium text-sm text-slate-700">Allergies</span>
                        {allergies.length > 0 && (
                            <span className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full">
                                {allergies.length}
                            </span>
                        )}
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${allergiesOpen ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3 px-1">
                    <div className="space-y-3">
                        {/* Existing allergies */}
                        {allergies.map((allergy, index) => (
                            <div key={index} className="flex items-start gap-2 p-2 bg-rose-50 rounded-lg">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-rose-800">{allergy.allergen}</p>
                                    {allergy.reaction && (
                                        <p className="text-xs text-rose-600">{allergy.reaction}</p>
                                    )}
                                </div>
                                <button
                                    onClick={() => removeAllergy(index)}
                                    className="text-rose-400 hover:text-rose-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ))}

                        {/* Add new allergy */}
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                            <Input
                                value={newAllergen}
                                onChange={(e) => setNewAllergen(e.target.value)}
                                className="h-8 text-sm"
                                placeholder="Allergen (e.g., Penicillin)"
                            />
                            <Input
                                value={newReaction}
                                onChange={(e) => setNewReaction(e.target.value)}
                                className="h-8 text-sm"
                                placeholder="Reaction (e.g., Hives)"
                            />
                            <Button
                                onClick={addAllergy}
                                disabled={!newAllergen.trim()}
                                size="sm"
                                variant="outline"
                                className="w-full gap-1 text-xs"
                            >
                                <Plus className="w-3 h-3" />
                                Add Allergy
                            </Button>
                        </div>
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </div>
    );
}
