'use client'
import React from 'react';
import { useRouter } from 'next/navigation';
import KycResult from '@/components/kyc/KycResult';

const FailedPage: React.FC = () => {
  const router = useRouter();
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
      supportText="Your verification information is securely stored and encrypted. If you have any questions, please contact our support."
      bgColor="bg-rose-500"
    />
  );
};

export default FailedPage; 