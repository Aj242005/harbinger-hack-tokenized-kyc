'use client';

import React, { useState } from 'react';
import KycInput from './KycInput';
import { useIPFS } from '@/hooks/useIPFS';
import { useWalletKit } from '@mysten/wallet-kit';
import { TransactionBlock } from '@mysten/sui.js/transactions';

export default function KycForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    country: '',
  });

  const { uploadJSON, ipfsHash, loading } = useIPFS();
  const { signAndExecuteTransactionBlock } = useWalletKit();

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    try {
      const cid = await uploadJSON(formData);

      const tx = new TransactionBlock();

      const cidBytes = Array.from(new TextEncoder().encode(cid));
      const cidArg = tx.pure(cidBytes);

      tx.moveCall({
        target: 'kyc::ipfs_store::upload_hash', // replace with your actual package name
        arguments: [cidArg],
      });

      const result = await signAndExecuteTransactionBlock({ transactionBlock: tx });
      console.log('Stored on Sui:', result);
      alert('✅ CID stored on Sui blockchain!');
    } catch (err) {
      console.error('Upload or transaction failed:', err);
      alert('❌ Something went wrong!');
    }
  };

  return (
    <div className="space-y-4">
      <KycInput label="Name" required type="text" placeholder="Enter full name" name="name" value={formData.name} onChange={handleChange} />
      <KycInput label="Email" required type="email" placeholder="Enter email" name="email" value={formData.email} onChange={handleChange} />
      <KycInput label="Country" required type="select" name="country" value={formData.country} onChange={handleChange} />

      <button onClick={handleSubmit} disabled={loading} className="px-4 py-2 bg-blue-500 text-white rounded">
        {loading ? 'Uploading...' : 'Submit KYC to Blockchain'}
      </button>

      {ipfsHash && (
        <p>
          ✅ IPFS Hash:{' '}
          <a href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`} target="_blank" rel="noopener noreferrer">
            {ipfsHash}
          </a>
        </p>
      )}
    </div>
  );
}
