'use client'
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import KycResult from '../../../../components/KycResult';
import { useKyc } from '@/app/context/KycContext';


const SuccessPage: React.FC = () => {
  const router = useRouter();
  const { kycData } = useKyc();
  const [completionData, setCompletionData] = useState<any>(null);

  useEffect(() => {
    // Load completion data from localStorage
    const storedData = localStorage.getItem('kycCompletionData');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        setCompletionData(parsedData);
        console.log('✅ Loaded completion data:', parsedData);
      } catch (error) {
        console.error('❌ Error loading completion data:', error);
      }
    }
  }, []);

  const downloadCertificate = () => {
    if (!completionData) {
      alert('No completion data available');
      return;
    }

    const certificateData = {
      kycHash: completionData.kycHash,
      walrusResult: completionData.walrusResult,
      completedSteps: ['step1', 'step2', 'step3', 'step4'],
      completionDate: completionData.completionDate,
      walletAddress: localStorage.getItem("walletAddress"),
      step1Data: kycData.step1,
      certificateId: `KYC-${Date.now()}`,
      status: 'APPROVED',
      issuer: 'KYC Verification System'
    };

    const dataStr = JSON.stringify(certificateData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kyc-certificate-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusText = () => {
    return '✔️ Verification status : Approved & Hash Stored';
  };

  const getIssueList = () => {
    const baseList = [
      'Access to all platform features',
      'Higher transaction limits',
      'Enhanced security features',
      'Premium support access',
    ];

    if (completionData?.kycHash) {
      baseList.push(`KYC Hash: ${completionData.kycHash.substring(0, 16)}...`);
    }

    if (completionData?.walrusResult?.blobId) {
      baseList.push(`Walrus Blob ID: ${completionData.walrusResult.blobId}`);
    }

    return baseList;
  };
  return (
    <KycResult
      status="success"
      title="KYC Verification Complete"
      message="Congratulations! Your KYC verification has been successfully completed and approved."
      statusText={getStatusText()}
      issueList={getIssueList()}
      buttons={[
        {
          label: 'Go to dashboard',
          onClick: () => router.push('/dashboard'),
          color: 'bg-red-500 text-white hover:bg-red-600',
        },
        {
          label: 'Download certificate',
          onClick: downloadCertificate,
          color: 'bg-yellow-400 text-white hover:bg-yellow-500',
        },
        {
          label: 'Back to home',
          onClick: () => router.push('/'),
          color: 'bg-blue-500 text-white hover:bg-blue-600',
        },
      ]}
      supportText="Your verification information is securely stored and encrypted. Your KYC hash is stored in Walrus decentralized storage for maximum security."
      bgColor="bg-emerald-500"
    />
  );
};

export default SuccessPage; 