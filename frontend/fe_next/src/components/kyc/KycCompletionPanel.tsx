'use client';

import React, { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { useKyc } from '@/app/context/KycContext';
import { createKycHash, type KycHashData } from '@/utils/kycHash';
import { storeKycHashInWalrus, type KycCompleteData } from '@/utils/walrusStore';

const KycCompletionPanel: React.FC = () => {
  const router = useRouter();
  const { kycData } = useKyc();
  const [loading, setLoading] = useState(false);
  const [kycHash, setKycHash] = useState<string>('');
  const [walrusResult, setWalrusResult] = useState<any>(null);
  const [step, setStep] = useState<'generating' | 'storing' | 'completed' | 'error'>('generating');

  useEffect(() => {
    handleKycCompletion();
  }, []);

  const handleKycCompletion = async () => {
    setLoading(true);
    setStep('generating');

    try {
      // Step 1: Generate KYC Hash
      console.log('🔄 Generating KYC hash...');
      
      if (!kycData.step1) {
        throw new Error('Step 1 data is missing');
      }

      const hashData: KycHashData = {
        fullName: kycData.step1.fullName,
        dob: kycData.step1.dob,
        country: kycData.step1.country,
        email: kycData.step1.email,
      };

      const generatedHash = await createKycHash(hashData);
      setKycHash(generatedHash);
      console.log('✅ KYC hash generated:', generatedHash);

      // Step 2: Store in Walrus
      setStep('storing');
      console.log('🔄 Storing KYC hash in Walrus...');

      const completeData: KycCompleteData = {
        ...hashData,
        kycHash: generatedHash,
        completedSteps: ['step1', 'step2', 'step3', 'step4'],
        walletAddress: localStorage.getItem("walletAddress") || undefined
      };

      const result = await storeKycHashInWalrus(completeData);
      setWalrusResult(result);

      if (result.success) {
        setStep('completed');
        console.log('✅ KYC process completed successfully');
      } else {
        setStep('error');
        console.error('❌ Failed to store KYC hash in Walrus:', result.message);
      }

    } catch (error) {
      console.error('❌ Error during KYC completion:', error);
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  const getStepIcon = (currentStep: string) => {
    switch (currentStep) {
      case 'generating':
        return '🔄';
      case 'storing':
        return '📡';
      case 'completed':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '⏳';
    }
  };

  const getStepMessage = (currentStep: string) => {
    switch (currentStep) {
      case 'generating':
        return 'Generating secure KYC hash...';
      case 'storing':
        return 'Storing hash in Walrus blockchain storage...';
      case 'completed':
        return 'KYC process completed successfully!';
      case 'error':
        return 'Error occurred during KYC completion';
      default:
        return 'Processing...';
    }
  };

  const exportCompletionData = () => {
    const completionData = {
      kycHash,
      walrusResult,
      completedSteps: ['step1', 'step2', 'step3', 'step4'],
      completionDate: new Date().toISOString(),
      walletAddress: localStorage.getItem("walletAddress"),
      step1Data: kycData.step1,
      step2Data: kycData.step2,
      step3Data: kycData.step3,
    };

    const dataStr = JSON.stringify(completionData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kyc-completion-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 w-full">
      <button
        onClick={() => router.push('/kyc/page4')}
        className="border border-gray-400 rounded-full px-6 py-2 bg-white mb-6 cursor-pointer text-gray-700 hover:bg-gray-100 transition flex items-center"
      >
        <span className="mr-2">←</span> Back To Face Verification
      </button>

      <h1 className="font-bold text-3xl mb-6">KYC Process Completion</h1>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center mb-4">
          <div className="text-3xl mr-4">{getStepIcon(step)}</div>
          <div>
            <h2 className="text-xl font-semibold">{getStepMessage(step)}</h2>
            {loading && <div className="text-gray-500">Please wait...</div>}
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${step === 'generating' || step === 'storing' || step === 'completed' ? 'text-blue-600' : 'text-gray-400'}`}>
              Generate Hash
            </span>
            <span className={`text-sm ${step === 'storing' || step === 'completed' ? 'text-blue-600' : 'text-gray-400'}`}>
              Store in Walrus
            </span>
            <span className={`text-sm ${step === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>
              Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                step === 'generating' ? 'bg-blue-500 w-1/3' :
                step === 'storing' ? 'bg-blue-500 w-2/3' :
                step === 'completed' ? 'bg-green-500 w-full' :
                step === 'error' ? 'bg-red-500 w-1/3' : 'bg-gray-300 w-0'
              }`}
            />
          </div>
        </div>

        {/* Hash Display */}
        {kycHash && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Generated KYC Hash:</h3>
            <div className="font-mono text-sm text-gray-700 break-all">
              {kycHash}
            </div>
          </div>
        )}

        {/* Walrus Result */}
        {walrusResult && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Walrus Storage Result:</h3>
            <div className="text-sm">
              <div className={`mb-1 ${walrusResult.success ? 'text-green-600' : 'text-red-600'}`}>
                Status: {walrusResult.success ? 'Success' : 'Failed'}
              </div>
              <div className="text-gray-700 mb-1">
                Message: {walrusResult.message}
              </div>
              {walrusResult.blobId && (
                <div className="text-gray-700 mb-1">
                  Blob ID: <span className="font-mono">{walrusResult.blobId}</span>
                </div>
              )}
              <div className="text-gray-700">
                Type: {walrusResult.original === 0 ? 'Duplicate' : walrusResult.original === 1 ? 'New' : 'Error'}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          {step === 'completed' && (
            <>
              <button
                onClick={exportCompletionData}
                className="bg-green-600 text-white rounded-lg py-3 px-6 font-semibold text-lg cursor-pointer transition hover:bg-green-700"
              >
                📄 Export Completion Data
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-blue-600 text-white rounded-lg py-3 px-6 font-semibold text-lg cursor-pointer transition hover:bg-blue-700"
              >
                🏠 Back to Dashboard
              </button>
            </>
          )}
          
          {step === 'error' && (
            <button
              onClick={handleKycCompletion}
              className="bg-red-600 text-white rounded-lg py-3 px-6 font-semibold text-lg cursor-pointer transition hover:bg-red-700"
            >
              🔄 Retry KYC Completion
            </button>
          )}
        </div>
      </div>

      {/* Information Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">What happens next?</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Your KYC data is securely hashed using SHA-256</li>
          <li>• The hash is stored in Walrus decentralized storage</li>
          <li>• Your original data remains private and secure</li>
          <li>• You can verify your KYC status using the generated hash</li>
        </ul>
      </div>
    </div>
  );
};

export default KycCompletionPanel;
