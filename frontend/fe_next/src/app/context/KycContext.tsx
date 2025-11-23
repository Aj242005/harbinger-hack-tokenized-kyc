'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface KycData {
  step1?: {
    fullName: string;
    dob: string;
    country: string;
    email: string;
  };
  step2?: {
    aadhaarNumber: string;
    address: string;
  };
  step3?: {
    name: string;
    dob: string;
    address: string;
    aadhaarNumber: string;
    extractedText: string;
  };
}

interface ComparisonSummary {
  [key: string]: {
    step1: string;
    ocr: string;
    match: boolean;
  };
}

interface KycContextType {
  kycData: KycData;
  comparisonSummary: ComparisonSummary | null;
  setComparisonSummary: (summary: ComparisonSummary) => void;
  setStep1Data: (data: KycData['step1']) => void;
  setStep2Data: (data: KycData['step2']) => void;
  setStep3Data: (data: KycData['step3']) => void;
}

const KycContext = createContext<KycContextType | undefined>(undefined);

export const useKyc = () => {
  const context = useContext(KycContext);
  if (!context) {
    throw new Error('useKyc must be used within KycProvider');
  }
  return context;
};

export const KycProvider = ({ children }: { children: ReactNode }) => {
  const [kycData, setKycData] = useState<KycData>({});
  const [comparisonSummary, setComparisonSummary] = useState<ComparisonSummary | null>(null);

  const setStep1Data = (data: KycData['step1']) => {
    setKycData(prev => ({ ...prev, step1: data }));
  };

  const setStep2Data = (data: KycData['step2']) => {
    setKycData(prev => ({ ...prev, step2: data }));
  };

  const setStep3Data = (data: KycData['step3']) => {
    setKycData(prev => ({ ...prev, step3: data }));
  };

  return (
    <KycContext.Provider value={{ kycData, setStep1Data, setStep2Data, setStep3Data, comparisonSummary, setComparisonSummary }}>
      {children}
    </KycContext.Provider>
  );
};