'use client';
import React, { useState } from 'react';
import Tesseract from 'tesseract.js';

interface KYCData {
  name: string;
  dob: string;
  address: string;
}

interface Props {
  userEnteredData: KYCData;         // From KYC Step 1
  uploadedDocImage: File;           // From KYC Step 3
}

const KYCDataComparer: React.FC<Props> = ({ userEnteredData, uploadedDocImage }) => {
  const [ocrData, setOcrData] = useState<KYCData | null>(null);
  const [result, setResult] = useState<string>('');

  const extractTextFromImage = async () => {
    const worker = await Tesseract.createWorker('eng');

    const {
      data: { text },
    } = await Tesseract.recognize(uploadedDocImage, 'eng');

    console.log('OCR Text:', text);

    // Simulate parsing for simplicity; in production, regex & NLP for better accuracy
    const extractedData: KYCData = {
      name: text.match(/Name\s*:\s*(.*)/i)?.[1]?.trim() || '',
      dob: text.match(/DOB\s*:\s*(.*)/i)?.[1]?.trim() || '',
      address: text.match(/Address\s*:\s*(.*)/i)?.[1]?.trim() || '',
    };

    setOcrData(extractedData);

    // Compare fields
    const compare = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase());

    const isNameMatch = compare(extractedData.name, userEnteredData.name);
    const isDobMatch = compare(extractedData.dob, userEnteredData.dob);
    const isAddressMatch = compare(extractedData.address, userEnteredData.address);

    setResult(`
      Name Match: ${isNameMatch}
      DOB Match: ${isDobMatch}
      Address Match: ${isAddressMatch}
    `);
  };

  return (
    <div className="p-4 border rounded-xl">
      <button onClick={extractTextFromImage} className="bg-blue-500 text-white p-2 rounded">
        Compare KYC Data
      </button>
      {ocrData && (
        <div className="mt-4">
          <h3>Extracted OCR Data:</h3>
          <pre>{JSON.stringify(ocrData, null, 2)}</pre>
        </div>
      )}
      {result && (
        <div className="mt-4">
          <h3>Comparison Result:</h3>
          <pre>{result}</pre>
        </div>
      )}
    </div>
  );
};

export default KYCDataComparer;
