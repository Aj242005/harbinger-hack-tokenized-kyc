'use client'
import React from 'react';
import { useRouter } from 'next/navigation';
import KycResult from '../../../../components/KycResult';

const FailedPage: React.FC = () => {
  const router = useRouter();

  const downloadFailureReport = () => {
    const reportData = {
      status: 'FAILED',
      failureDate: new Date().toISOString(),
      walletAddress: localStorage.getItem("walletAddress"),
      reportId: `KYC-FAILED-${Date.now()}`,
      reason: 'KYC verification could not be completed successfully',
      nextSteps: [
        'Re-upload clear and valid documents',
        'Ensure your details match official records',
        'Complete face verification in a well-lit area',
        'Make sure your internet connection is stable during the process',
      ]
    };

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kyc-failure-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  return (
    <KycResult
      status="failed"
      title="KYC Verification Failed"
      message="We're sorry, but your KYC verification couldn't be completed successfully."
      statusText="❌ Verification status : Failed"
      issueList={[
        'Re-upload clear and valid documents',
        'Ensure your details match official records',
        'Complete face verification in a well-lit area',
        'Make sure your internet connection is stable during the process',
      ]}
      buttons={[
        {
          label: 'Retry KYC Process',
          onClick: () => router.push('/kyc/page1'),
          color: 'bg-yellow-400 text-white hover:bg-yellow-500',
        },
        {
          label: 'Download Report',
          onClick: downloadFailureReport,
          color: 'bg-orange-500 text-white hover:bg-orange-600',
        },
        {
          label: 'Back to home',
          onClick: () => router.push('/'),
          color: 'bg-blue-500 text-white hover:bg-blue-600',
        },
        {
          label: 'Contact Support',
          onClick: () => alert('Contact support'),
          color: 'bg-red-500 text-white hover:bg-red-600',
        },
      ]}
      supportText="Your verification attempt has been recorded. Please try again or contact support if you need assistance."
      bgColor="bg-rose-500"
    />
  );
};

export default FailedPage; 