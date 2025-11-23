'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadModels, getFaceDescriptor, compareFaceDescriptors } from '@/hooks/useFaceAPI';
import { useKyc } from '@/app/context/KycContext';
import { createKycHash, type KycHashData } from '@/utils/kycHash';
import { storeKycHashInWalrus, type KycCompleteData } from '@/utils/walrusStore';

interface Props {
  capturedBlob: Blob;
}

interface ExtractedFaceData {
  image: string;
  descriptor: Float32Array;
  timestamp: number;
  fileName: string;
}

const FaceCompareComponent: React.FC<Props> = ({ capturedBlob }) => {
  const router = useRouter();
  const { kycData } = useKyc();
  const [extractedFaceData, setExtractedFaceData] = useState<ExtractedFaceData | null>(null);
  const [result, setResult] = useState<{ isMatch: boolean; distance: number } | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [showNavigation, setShowNavigation] = useState(false);
  const [isStoringHash, setIsStoringHash] = useState(false);
  const [storeResult, setStoreResult] = useState<any>(null);

  useEffect(() => {
    loadModels()
      .then(() => {
        setModelsLoaded(true);
        console.log('✅ Models loaded for comparison');
      })
      .catch(err => {
        console.error("Model loading failed:", err);
        alert("Failed to load face recognition models");
      });
  }, []);

  useEffect(() => {
    const storedData = localStorage.getItem('kycFaceData');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        parsedData.descriptor = new Float32Array(parsedData.descriptor);
        setExtractedFaceData(parsedData);
        console.log('✅ Extracted face data loaded from localStorage');
      } catch (error) {
        console.error('Error parsing stored face data:', error);
        alert('Error loading extracted face data. Please go back and extract face from ID again.');
      }
    } else {
      alert('No extracted face data found. Please go back and extract face from ID first.');
    }
  }, []);

  const handleCompare = async () => {
    if (!modelsLoaded) {
      alert('Models are still loading. Please wait...');
      return;
    }

    if (!extractedFaceData || !capturedBlob) {
      alert('Missing comparison data. Please ensure you have both extracted face and captured selfie.');
      return;
    }

    setIsComparing(true);
    setResult(null);

    try {
      console.log('Starting face comparison...');
      
      const selfieDescriptor = await getFaceDescriptor(capturedBlob);
      
      const idDescriptor = extractedFaceData.descriptor;
      
      const comparison = compareFaceDescriptors(idDescriptor, selfieDescriptor);
      setResult(comparison);
      
      console.log('✅ Face comparison completed:', comparison);
      
      // Only proceed if face match is successful
      if (comparison.isMatch) {
        // Show navigation immediately for successful match
        setShowNavigation(true);
      } else {
        // For failed matches, show navigation after 2 seconds
        setTimeout(() => {
          setShowNavigation(true);
        }, 2000);
      }
      
    } catch (error) {
      console.error('Face comparison failed:', error);
      alert("Face comparison failed: " + error);
    } finally {
      setIsComparing(false);
    }
  };

  const handleNavigation = async (success: boolean) => {
    if (success) {
      // Generate and store hash before navigating to success
      setIsStoringHash(true);
      
      try {
        if (!kycData.step1) {
          throw new Error('Step 1 data is missing');
        }

        // Generate KYC Hash
        const hashData: KycHashData = {
          fullName: kycData.step1.fullName,
          dob: kycData.step1.dob,
          country: kycData.step1.country,
          email: kycData.step1.email,
        };

        const generatedHash = await createKycHash(hashData);
        console.log('✅ KYC hash generated:', generatedHash);

        // Store in Walrus
        const completeData: KycCompleteData = {
          ...hashData,
          kycHash: generatedHash,
          completedSteps: ['step1', 'step2', 'step3', 'step4'],
          walletAddress: localStorage.getItem("walletAddress") || undefined
        };

        const walrusResult = await storeKycHashInWalrus(completeData);
        setStoreResult(walrusResult);
        
        if (walrusResult.success) {
          console.log('✅ Hash stored successfully, navigating to success');
          // Store the results in localStorage for the success page
          localStorage.setItem('kycCompletionData', JSON.stringify({
            kycHash: generatedHash,
            walrusResult,
            completionDate: new Date().toISOString()
          }));
          router.push('/kyc/result/success');
        } else {
          console.log('❌ Hash storage failed, navigating to failed');
          router.push('/kyc/result/failed');
        }
      } catch (error) {
        console.error('❌ Error during KYC completion:', error);
        router.push('/kyc/result/failed');
      } finally {
        setIsStoringHash(false);
      }
    } else {
      // For failed face verification, go directly to failed page
      router.push('/kyc/result/failed');
    }
  };

  return (
    <div className="p-6 border-t bg-gray-50">
      <h2 className="text-xl font-bold mb-4">Face Verification</h2>
      
      {extractedFaceData && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Face extracted from ID:</p>
          <img
            src={extractedFaceData.image}
            alt="Extracted Face from ID"
            className="w-24 h-24 object-cover border rounded shadow"
          />
          <p className="text-xs text-gray-500 mt-1">
            From: {extractedFaceData.fileName}
          </p>
        </div>
      )}

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">Captured selfie:</p>
        <img
          src={URL.createObjectURL(capturedBlob)}
          alt="Captured Selfie"
          className="w-24 h-24 object-cover border rounded shadow"
        />
      </div>

      <button 
        onClick={handleCompare} 
        disabled={!modelsLoaded || isComparing || !extractedFaceData}
        className={`px-6 py-3 rounded font-semibold text-white transition-colors ${
          !modelsLoaded || isComparing || !extractedFaceData
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'
        }`}
      >
        {isComparing ? 'Comparing Faces...' : 'Verify Identity'}
      </button>

      {!modelsLoaded && (
        <p className="text-sm text-orange-600 italic mt-2">
          Loading face recognition models...
        </p>
      )}

      {!extractedFaceData && modelsLoaded && (
        <p className="text-sm text-red-600 italic mt-2">
          No extracted face data found. Please go back and extract face from ID first.
        </p>
      )}

      {result && (
        <div className={`mt-6 p-4 rounded border-2 ${
          result.isMatch 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center mb-2">
            <span className="text-2xl mr-2">
              {result.isMatch ? '✅' : '❌'}
            </span>
            <span className={`text-lg font-bold ${
              result.isMatch ? 'text-green-700' : 'text-red-700'
            }`}>
              {result.isMatch ? 'Identity Verified!' : 'Identity Not Verified'}
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Similarity Score: {((1 - result.distance) * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Distance: {result.distance.toFixed(4)} (lower is better)
          </p>
        </div>
      )}

      {/* Storage Status */}
      {isStoringHash && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-blue-700 font-medium">Storing KYC hash in Walrus...</span>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      {showNavigation && result && !isStoringHash && (
        <div className="mt-6 flex gap-4">
          <button
            onClick={() => handleNavigation(result.isMatch)}
            disabled={isStoringHash}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold text-white transition disabled:opacity-50 ${
              result.isMatch 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {result.isMatch ? '✅ Complete KYC Process' : '❌ Go to Failed Page'}
          </button>
          <button
            onClick={() => setShowNavigation(false)}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            Stay Here
          </button>
        </div>
      )}
    </div>
  );
};

export default FaceCompareComponent;