'use client';

import React, { useState, useEffect } from 'react';
import { IngestionPage } from '@/components/ingestion-page';
import { ReconciliationWorkbench } from '@/components/reconciliation-workbench';
import { FinalReview } from '@/components/final-review';
import { WorkbenchSkeleton } from '@/components/skeleton-loaders';
import { getMockSession, generateFinalReview } from '@/lib/mock-data';
import type { MedicationSession, FinalReviewData } from '@/lib/mock-data';

// Screen states for the reconciliation flow
type AppScreen = 'ingestion' | 'loading' | 'workbench' | 'review';

export default function MediscanPage() {
  // Screen state machine
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('ingestion');
  const [isScanning, setIsScanning] = useState(false);
  const [isAddMedicineModalOpen, setIsAddMedicineModalOpen] = useState(false);

  // Session data
  const [session, setSession] = useState<MedicationSession | null>(null);
  const [reviewData, setReviewData] = useState<FinalReviewData | null>(null);

  // Handle simulated mobile scan from ingestion page
  const handleSimulateScan = () => {
    setIsScanning(true);

    // Wait 1.5s to simulate scanning
    setTimeout(() => {
      setIsScanning(false);
      // Show skeleton loading state
      setCurrentScreen('loading');
    }, 1500);
  };

  // Effect to load data after transitioning to loading state
  useEffect(() => {
    if (currentScreen === 'loading') {
      // Simulate data processing/loading time (shows skeleton)
      const timer = setTimeout(() => {
        const mockSession = getMockSession();
        setSession(mockSession);
        setCurrentScreen('workbench');
      }, 1200); // 1.2s skeleton display for calm transition

      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Handle session updates (conflict resolutions)
  const handleUpdateSession = (updatedSession: MedicationSession) => {
    setSession(updatedSession);
  };

  // Handle reconciliation complete
  const handleComplete = () => {
    if (session) {
      const finalData = generateFinalReview(session);
      setReviewData(finalData);
      setCurrentScreen('review');
    }
  };

  // Open Add Medicine modal
  const handleAddMedicine = () => {
    setIsAddMedicineModalOpen(true);
  };

  // Close Add Medicine modal
  const handleAddMedicineModalClose = () => {
    setIsAddMedicineModalOpen(false);
  };

  // Reset to start new reconciliation
  const handleReset = () => {
    setSession(null);
    setReviewData(null);
    setCurrentScreen('ingestion');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Ingestion Page (Step 1) */}
      {currentScreen === 'ingestion' && (
        <IngestionPage
          onSimulateScan={handleSimulateScan}
          isScanning={isScanning}
        />
      )}

      {/* Skeleton Loading State - Calm transition */}
      {currentScreen === 'loading' && (
        <WorkbenchSkeleton />
      )}

      {/* Reconciliation Workbench (Step 2) */}
      {currentScreen === 'workbench' && session && (
        <ReconciliationWorkbench
          session={session}
          onUpdateSession={handleUpdateSession}
          onComplete={handleComplete}
          onAddMedicine={handleAddMedicine}
          isAddingMedicine={isAddMedicineModalOpen}
          onAddMedicineModalClose={handleAddMedicineModalClose}
        />
      )}

      {/* Final Review (Step 3) */}
      {currentScreen === 'review' && reviewData && session && (
        <FinalReview
          data={reviewData}
          session={session}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
