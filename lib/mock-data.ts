// ============================================
// MEDISCAN MOCK DATA - Refined Data Structures
// ============================================

/**
 * Core medication data structure with all required fields.
 * Used throughout the application for medication display and reconciliation.
 */
export interface Medication {
  /** Unique identifier for the medication entry */
  id: string;
  /** Generic or brand name of the medication */
  name: string;
  /** Strength/amount (e.g., "20mg", "500mcg") */
  dosage: string;
  /** How often taken (e.g., "Once daily", "Twice daily with meals") */
  frequency: string;
  /** Administration route (e.g., "Oral", "Topical", "Subcutaneous") */
  route: string;
  /** NDC (National Drug Code) if available */
  ndc?: string;
  /** Prescribing physician name */
  prescriber?: string;
  /** Start date of medication */
  startDate?: string;
  /** Stop date of medication (if applicable) */
  stopDate?: string;
  /** Why to take / indication */
  purpose?: string;
  /** Schedule: morning */
  scheduleMorning?: boolean;
  /** Schedule: noon */
  scheduleNoon?: boolean;
  /** Schedule: evening */
  scheduleEvening?: boolean;
  /** Schedule: bedtime */
  scheduleBedtime?: boolean;
  /** Schedule: as needed (PRN) */
  scheduleAsNeeded?: boolean;
}

/**
 * Scanned medication with OCR confidence scoring.
 * Extended from Medication to include recognition accuracy.
 */
export interface ScannedMedication extends Medication {
  /** 
   * OCR confidence score from 0.0 to 1.0 
   * - 0.9-1.0: High confidence (green indicator)
   * - 0.7-0.9: Medium confidence (amber indicator)
   * - <0.7: Low confidence (needs manual review)
   */
  confidenceScore: number;
  /** Source of the scan (bottle label, prescription sheet, etc.) */
  scanSource: 'bottle_label' | 'prescription' | 'medication_list' | 'manual_entry';
}

/**
 * Conflict item representing a discrepancy between ordered and scanned medications.
 */
export interface ConflictItem {
  /** Unique conflict identifier */
  id: string;
  /** Type of conflict detected */
  type: 'dosage_mismatch' | 'frequency_mismatch' | 'missing' | 'new' | 'name_mismatch';
  /** Medication from the physician's order (null if new medication found) */
  ordered: Medication | null;
  /** Medication from bottle/scan (null if missing from scan) */
  scanned: ScannedMedication | null;
  /** Whether this conflict has been addressed */
  resolved: boolean;
  /** User's resolution choice */
  resolution?: 'keep_order' | 'keep_bottle' | 'discontinue';
  /** Optional note added during resolution */
  resolutionNote?: string;
}

/**
 * Verified medication match - no discrepancy found.
 */
export interface VerifiedItem {
  /** Unique identifier */
  id: string;
  /** The matched medication data */
  medication: Medication;
  /** Confirmation source */
  source: 'matched';
  /** Match confidence (how closely order and scan matched) */
  matchConfidence: number;
}

/**
 * Patient demographic and contact information for the legacy form.
 */
export interface PatientInfo {
  /** Full name */
  name: string;
  /** Street address */
  address?: string;
  /** Phone number */
  phoneNumber?: string;
  /** Date of birth */
  birthDate?: string;
  /** Emergency contact name and number */
  emergencyContact?: string;
  /** Primary care physician name */
  primaryPhysician?: string;
  /** Pharmacy name and phone */
  pharmacyInfo?: string;
}

/**
 * Immunization record for the legacy form.
 */
export interface ImmunizationRecord {
  /** Pneumonia vaccine date (mm/yyyy) */
  pneumoniaVaccine?: string;
  /** Flu vaccine date (mm/yyyy) */
  fluVaccine?: string;
  /** Tetanus vaccine date (mm/yyyy) */
  tetanusVaccine?: string;
}

/**
 * Allergy information.
 */
export interface AllergyInfo {
  /** Allergy name/substance */
  allergen: string;
  /** Reaction description */
  reaction: string;
}

/**
 * Complete medication reconciliation session.
 */
export interface MedicationSession {
  /** Patient identifier */
  patientId: string;
  /** Patient full name */
  patientName: string;
  /** Date of admission/visit */
  admissionDate: string;
  /** Facility or care setting */
  facility?: string;
  /** List of conflicts requiring resolution */
  conflicts: ConflictItem[];
  /** List of verified/matched medications */
  verified: VerifiedItem[];
  /** Extended patient info for legacy form */
  patientInfo?: PatientInfo;
  /** Immunization records */
  immunizations?: ImmunizationRecord;
  /** Allergies list */
  allergies?: AllergyInfo[];
}

/**
 * Returns mock session data for the medication reconciliation flow.
 * Called when user clicks [Simulate Mobile Scan] button.
 */
export function getMockSession(): MedicationSession {
  return {
    patientId: 'PT-2024-0891',
    patientName: 'Eleanor Williams',
    admissionDate: '2024-12-09',
    facility: 'Sunrise Home Health',
    patientInfo: {
      name: 'Eleanor Williams',
      address: '',
      phoneNumber: '',
      birthDate: '',
      emergencyContact: '',
      primaryPhysician: '',
      pharmacyInfo: '',
    },
    immunizations: {
      pneumoniaVaccine: '',
      fluVaccine: '',
      tetanusVaccine: '',
    },
    allergies: [],
    conflicts: [
      // Conflict 1: Dosage mismatch
      {
        id: 'conflict-1',
        type: 'dosage_mismatch',
        ordered: {
          id: 'med-1a',
          name: 'Furosemide (Lasix)',
          dosage: '20mg',
          frequency: 'Once daily',
          route: 'Oral',
          prescriber: 'Dr. Sarah Chen',
        },
        scanned: {
          id: 'med-1b',
          name: 'Furosemide (Lasix)',
          dosage: '40mg',
          frequency: 'Once daily',
          route: 'Oral',
          confidenceScore: 0.94,
          scanSource: 'bottle_label',
        },
        resolved: false,
      },
      // Conflict 2: Missing (ordered but not found in scan)
      {
        id: 'conflict-2',
        type: 'missing',
        ordered: {
          id: 'med-2',
          name: 'Metoprolol Tartrate',
          dosage: '25mg',
          frequency: 'Twice daily',
          route: 'Oral',
          prescriber: 'Dr. Sarah Chen',
        },
        scanned: null,
        resolved: false,
      },
      // Conflict 3: New medication found in scan
      {
        id: 'conflict-3',
        type: 'new',
        ordered: null,
        scanned: {
          id: 'med-3',
          name: 'Atorvastatin',
          dosage: '10mg',
          frequency: 'Once daily at bedtime',
          route: 'Oral',
          confidenceScore: 0.89,
          scanSource: 'bottle_label',
        },
        resolved: false,
      },
    ],
    verified: [
      {
        id: 'verified-1',
        medication: {
          id: 'med-v1',
          name: 'Lisinopril',
          dosage: '10mg',
          frequency: 'Once daily',
          route: 'Oral',
        },
        source: 'matched',
        matchConfidence: 0.98,
      },
      {
        id: 'verified-2',
        medication: {
          id: 'med-v2',
          name: 'Amlodipine',
          dosage: '5mg',
          frequency: 'Once daily',
          route: 'Oral',
        },
        source: 'matched',
        matchConfidence: 0.96,
      },
      {
        id: 'verified-3',
        medication: {
          id: 'med-v3',
          name: 'Metformin HCL',
          dosage: '500mg',
          frequency: 'Twice daily with meals',
          route: 'Oral',
        },
        source: 'matched',
        matchConfidence: 0.92,
      },
      {
        id: 'verified-4',
        medication: {
          id: 'med-v4',
          name: 'Omeprazole',
          dosage: '20mg',
          frequency: 'Once daily before breakfast',
          route: 'Oral',
        },
        source: 'matched',
        matchConfidence: 0.95,
      },
      {
        id: 'verified-5',
        medication: {
          id: 'med-v5',
          name: 'Aspirin',
          dosage: '81mg',
          frequency: 'Once daily',
          route: 'Oral',
        },
        source: 'matched',
        matchConfidence: 0.99,
      },
    ],
  };
}

/**
 * Final review data after reconciliation is complete.
 */
export interface FinalReviewData {
  /** Active medications to continue */
  activeMedications: Medication[];
  /** Medications that were discontinued */
  discontinuedMedications: Medication[];
  /** Date reconciliation was completed */
  reconciliationDate: string;
  /** User who performed the reconciliation */
  reconciledBy: string;
}

/**
 * Generates final review data from resolved session.
 */
export function generateFinalReview(session: MedicationSession): FinalReviewData {
  const activeMedications: Medication[] = [];
  const discontinuedMedications: Medication[] = [];

  // Add all verified medications as active
  session.verified.forEach((item) => {
    activeMedications.push(item.medication);
  });

  // Process resolved conflicts
  session.conflicts.forEach((conflict) => {
    if (conflict.resolved) {
      if (conflict.resolution === 'keep_order' && conflict.ordered) {
        activeMedications.push(conflict.ordered);
        if (conflict.scanned && conflict.type === 'dosage_mismatch') {
          // Create a medication from the scanned data for discontinued list
          const { confidenceScore, scanSource, ...medData } = conflict.scanned;
          discontinuedMedications.push(medData);
        }
      } else if (conflict.resolution === 'keep_bottle' && conflict.scanned) {
        const { confidenceScore, scanSource, ...medData } = conflict.scanned;
        activeMedications.push(medData);
        if (conflict.ordered && conflict.type === 'dosage_mismatch') {
          discontinuedMedications.push(conflict.ordered);
        }
      }
    }
  });

  return {
    activeMedications,
    discontinuedMedications,
    reconciliationDate: new Date().toISOString().split('T')[0],
    reconciledBy: 'Current User',
  };
}
