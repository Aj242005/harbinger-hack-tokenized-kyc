'use client';

import React, { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import KycInput from "./KycInput";
import KycButton from "./KycButton";
import { useIPFS } from '@/hooks/useIPFS';
import { useKyc } from '@/app/context/KycContext'; 

const KycRightPanel: React.FC = () => {
  const router = useRouter();

  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const { uploadFile, ipfsHash, loading: ipfsUploading } = useIPFS();
  const { setStep1Data } = useKyc(); 

  useEffect(() => {
    const addr = localStorage.getItem("walletAddress");
    setWalletAddress(addr ? addr.slice(0, 9) : "0x0957518a");
  }, []);

  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValidEmail = emailRegex.test(email);
    const isValidDate = dob !== "" && new Date(dob) < new Date();

    setIsFormValid(
      fullName.trim() !== "" &&
      isValidDate &&
      country.trim() !== "" &&
      isValidEmail
    );
  }, [fullName, dob, country, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      setStep1Data({
        fullName,
        dob,
        country,
        email,
      });

      alert('✅ Step 1 completed successfully!');
      router.push('/kyc/page2');
    } catch (err: any) {
      alert(err.message || "Failed to submit data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 w-full">
      <button
        onClick={() => router.push('/dashboard')}
        className="border border-gray-400 rounded-full px-6 py-2 bg-white mb-6 cursor-pointer text-gray-700 hover:bg-gray-100 transition"
      >
        ← Back To Dashboard
      </button>
      <h1 className="font-bold text-3xl mb-4">1. Personal Information</h1>
      <div className="bg-green-600 text-white rounded px-4 py-2 mb-6 font-medium w-fit">
        Wallet Connected : {walletAddress}
      </div>
      <form className="flex flex-col gap-5 mb-6" onSubmit={handleSubmit}>
        <KycInput
          label="Full Name"
          required
          placeholder="Full Name"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
        />
        <KycInput
          label="Date Of Birth"
          required
          type="date"
          value={dob}
          onChange={e => setDob(e.target.value)}
        />
        <KycInput
          label="Country"
          required
          placeholder="Country"
          type="select"
          value={country}
          onChange={e => setCountry(e.target.value)}
        />
        <KycInput
          label="Email Address"
          required
          placeholder="Email Address"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <KycButton disabled={loading || ipfsUploading}>
          {loading || ipfsUploading ? "Submitting..." : "Continue"}
        </KycButton>
      </form>

      {!isFormValid && (
        <div className="text-red-500 text-sm mt-2">
          Please fill in all required fields correctly to continue
        </div>
      )}

      {ipfsHash && (
        <div className="text-green-700 mt-4 text-sm">
          IPFS URL: <a href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`} target="_blank" rel="noopener noreferrer">
            {ipfsHash}
          </a>
        </div>
      )}

      <div className="text-gray-700 text-sm mt-4">
        <b>Note:</b> Your KYC data will be submitted to the SUI blockchain after this step.
        Make sure you have sufficient SUI tokens for gas fees.
      </div>
    </div>
  );
};

export default KycRightPanel;``
