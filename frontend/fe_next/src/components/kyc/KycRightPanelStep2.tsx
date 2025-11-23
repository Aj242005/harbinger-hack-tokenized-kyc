"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import KycInput from "./KycInput";
import KycButton from "./KycButton";
import { useIPFS } from "../../hooks/useIPFS";
import { useKyc } from "@/app/context/KycContext"; // ✅ import context
import { createKycHash, type KycHashData } from "@/utils/kycHash";

const KycRightPanelStep2: React.FC = () => {
  const router = useRouter();
  const [govIdType, setGovIdType] = useState("");
  const [govIdNumber, setGovIdNumber] = useState("");
  const [addressHash, setAddressHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const { setStep2Data, kycData } = useKyc(); // ✅ use context

  const govIdOptions = ["Aadhaar Card", "Passport", "Driving License"];

  useEffect(() => {
    setIsFormValid(govIdType.trim() !== "" && govIdNumber.trim() !== "");
  }, [govIdType, govIdNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      // ✅ Store in context
      setStep2Data({
        aadhaarNumber: govIdNumber,
        address: addressHash,
      });

      console.log("✅ Step 2 stored in context");
      router.push("/kyc/page3");
    } catch (err: any) {
      console.error("❌ Failed to store Step 2 data:", err);
      alert("Failed to store Step 2 data");
    } finally {
      setLoading(false);
    }
  };

  const exportStep2Data = async () => {
    try {
      // Prepare KYC data for hashing
      const kycHashData: KycHashData = {
        fullName: kycData.step1?.fullName || '',
        dob: kycData.step1?.dob || '',
        country: kycData.step1?.country || '',
        email: kycData.step1?.email || '',
        govIdType,
        govIdNumber,
        addressHash,
        walletAddress: localStorage.getItem("walletAddress") || undefined
      };

      // Generate hash from all KYC data
      const kycHash = await createKycHash(kycHashData);

      const step2Info = {
        // Step 1 data (personal information)
        fullName: kycData.step1?.fullName || '',
        dob: kycData.step1?.dob || '',
        country: kycData.step1?.country || '',
        email: kycData.step1?.email || '',
        
        // Step 2 data (document information)
        govIdType,
        govIdNumber,
        addressHash,
        
        // Wallet information
        walletAddress: localStorage.getItem("walletAddress") || '',
        
        // Generated hash
        kycHash,
        
        // Metadata
        exportDate: new Date().toISOString(),
        kycStep: 2,
        completedSteps: ['step1', 'step2']
      };

      const dataStr = JSON.stringify(step2Info, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kyc-complete-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      console.log('✅ KYC data exported with hash:', kycHash);
    } catch (error) {
      console.error('❌ Failed to export KYC data:', error);
      alert('Failed to export KYC data');
    }
  };

  return (
    <div className="p-8 w-full">
      <button
        onClick={() => router.push('/kyc/page1')}
        className="border border-gray-400 rounded-full px-6 py-2 bg-white mb-6 cursor-pointer text-gray-700 hover:bg-gray-100 transition flex items-center"
      >
        <span className="mr-2">←</span> Back To Personal Information
      </button>

      <h1 className="font-bold text-3xl mb-4">2. Document Type and ID Number</h1>

      <form className="flex flex-col gap-5 mb-6" onSubmit={handleSubmit}>
        <div>
          <label className="block font-medium mb-1">
            Government ID Type <span className="text-red-500">*</span>
          </label>
          <select
            className="border border-gray-300 rounded-md px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={govIdType}
            onChange={(e) => setGovIdType(e.target.value)}
            required
          >
            <option value="">Select an ID type</option>
            {govIdOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <KycInput
          label="Government ID Number (Hashed)"
          required
          placeholder="Enter Hashed ID Number"
          value={govIdNumber}
          onChange={e => setGovIdNumber(e.target.value)}
        />
        <div className="text-xs text-gray-500 mb-2 -mt-4">
          Note: Enter the hashed version of your ID number for privacy.
        </div>

        <KycInput
          label="Address (Hashed)"
          placeholder="Enter Hashed Address"
          value={addressHash}
          onChange={e => setAddressHash(e.target.value)}
        />
        <div className="text-xs text-gray-500 mb-2 -mt-4">
          Note: Enter the hashed version of your address for privacy.
        </div>

        <KycButton disabled={loading || !isFormValid}>
          {loading ? "Submitting..." : "Continue"}
        </KycButton>

        <button
          type="button"
          onClick={exportStep2Data}
          className="border border-green-500 text-green-500 rounded px-6 py-3 hover:bg-green-50 transition font-medium"
          disabled={!isFormValid}
        >
          📄 Export Complete KYC Data
        </button>
      </form>

      {!isFormValid && (
        <div className="text-red-500 text-sm mt-2">
          Please fill in all required fields to continue
        </div>
      )}
    </div>
  );
};

export default KycRightPanelStep2;
