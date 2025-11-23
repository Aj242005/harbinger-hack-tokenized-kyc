import { useState } from 'react';
import { uploadToPinata } from '@/utils/pinata';

export const useIPFS = () => {
  const [ipfsHash, setIpfsHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const uploadFile = async (file: File) => {
    setLoading(true);
    try {
      const hash = await uploadToPinata(file);
      setIpfsHash(hash);
      return hash;
    } catch (error) {
      console.error('Upload failed');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const uploadStep2Data = async (data: any) => {
    setLoading(true);
    try {
      const jsonBlob = new Blob([JSON.stringify(data)], { type: "application/json" });
      const jsonFile = new File([jsonBlob], "step2.json");
      const hash = await uploadToPinata(jsonFile);
      setIpfsHash(hash);
      return hash;
    } catch (error) {
      console.error("Step 2 upload failed:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const uploadJSONData = async (data: any) => {
    setLoading(true);
    try {
      const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
      const file = new File([blob], "data.json");
      const hash = await uploadToPinata(file);
      setIpfsHash(hash);
      return hash;
    } catch (error) {
      console.error("uploadJSONData failed:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    uploadFile,
    uploadStep2Data,
    uploadJSONData, 
    ipfsHash,
    loading,
  };
};
