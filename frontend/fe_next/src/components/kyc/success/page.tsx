'use client'
import React from 'react';
import { useRouter } from 'next/navigation';
import KycResult from '@/components/kyc/KycResult';

const SuccessPage: React.FC = () => {
  const router = useRouter();
  return (
    <KycResult
      status="success"
      title="KYC Verification Complete"
      message="Congratulations! Your KYC verification has been successfully completed and approved."
      statusText="✔️ Verification status : Approved"
      issueList={[
        'Access to all platform features',
        'Higher transaction limits',
        'Enhanced security features',
        'Premium support access',
      ]}
      buttons={[
        {
          label: 'Go to dashboard',
          onClick: () => router.push('/dashboard'),
          color: 'bg-red-500 text-white hover:bg-red-600',
        },
        {
          label: 'Download certificate',
          onClick: () => alert('Download certificate'),
          color: 'bg-yellow-400 text-white hover:bg-yellow-500',
        },
        {
          label: 'Back to home',
          onClick: () => router.push('/'),
          color: 'bg-blue-500 text-white hover:bg-blue-600',
        },
      ]}
      supportText="Your verification information is securely stored and encrypted. If you have any questions, please contact our support."
      bgColor="bg-emerald-500"
    />
  );
};

export default SuccessPage; 