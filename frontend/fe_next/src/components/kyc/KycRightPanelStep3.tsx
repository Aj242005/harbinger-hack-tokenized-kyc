"use client";
import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Tesseract from "tesseract.js";
import { useKyc } from "@/app/context/KycContext";

const CameraIcon = () => (
  <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
    <path d="M12 17a3 3 0 100-6 3 3 0 000 6z" fill="#0066FF" />
    <path d="M4 7V6a2 2 0 012-2h2.172a2 2 0 011.414.586l.828.828A2 2 0 0012.828 6H18a2 2 0 012 2v1" stroke="#0066FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="3" y="7" width="18" height="14" rx="2" stroke="#0066FF" strokeWidth="1.5" />
    <circle cx="12" cy="14" r="3" stroke="#0066FF" strokeWidth="1.5" />
  </svg>
);

const DocumentIcon = () => (
  <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="#0066FF" strokeWidth="1.5" />
    <path d="M8 7h8M8 11h8M8 15h4" stroke="#0066FF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const CloudIcon = () => (
  <svg width="40" height="40" fill="none" viewBox="0 0 40 40">
    <path d="M30.5 28a5.5 5.5 0 00-1.1-10.9A7 7 0 0010 20.5a5.5 5.5 0 001.5 10.8h19z" fill="#E3F0FF" />
    <path d="M20 17v8m0 0l-3-3m3 3l3-3" stroke="#0066FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M30.5 28a5.5 5.5 0 00-1.1-10.9A7 7 0 0010 20.5a5.5 5.5 0 001.5 10.8h19z" stroke="#0066FF" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

interface OCRData {
  name: string;
  dob: string;
  aadhaarNumber: string;
  address: string;
  extractedText: string;
}

interface KycInputData {
  name: string;
  dob: string;
  address: string;
  country: string;
}

interface Step1Data {
  fullName: string;
  dob: string;
  country: string;
  email: string;
  walletAddress: string;
}

interface ComparisonResult {
  nameMatch: boolean;
  dobMatch: boolean;
  addressMatch: boolean;
  countryMatch: boolean;
}

// Add these helper functions at the top
function normalize(str: string): string {
  return str.toLowerCase().replace(/\s+/g, '').replace(/[^\w]/g, '');
}

function getStep1Data(): Step1Data | null {
  // This should get data from your context or storage
  // For now, returning null - you'll need to implement this based on your data flow
  return null;
}

function compareKycData(
  userInput: KycInputData,
  ocrExtracted: KycInputData
): ComparisonResult {
  return {
    nameMatch: normalize(userInput.name) === normalize(ocrExtracted.name),
    dobMatch: normalize(userInput.dob) === normalize(ocrExtracted.dob),
    addressMatch: normalize(userInput.address) === normalize(ocrExtracted.address),
    countryMatch: normalize(userInput.country) === normalize(ocrExtracted.country),
  };
}

const KycRightPanelStep3: React.FC = () => {
  const router = useRouter();
  const { setStep3Data } = useKyc();

  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [ocrData, setOcrData] = useState<OCRData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const isValid = (file: File) =>
      ["image/png", "image/jpeg", "image/jpg"].includes(file.type) &&
      file.size <= 5 * 1024 * 1024;

    setIsFormValid(
      frontFile !== null &&
      backFile !== null &&
      isValid(frontFile) &&
      isValid(backFile)
    );

    if (frontFile && backFile) {
      processOCR();
    }
  }, [frontFile, backFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (file: File) => void) => {
    const file = e.target.files?.[0];
    if (file) setter(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, setter: (file: File) => void) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) setter(file);
  };

  const processOCR = async () => {
    setLoading(true);
    setError(null);
    setShowComparison(false);
    
    try {
      const [frontResult, backResult] = await Promise.all([
        Tesseract.recognize(frontFile!, 'eng'),
        Tesseract.recognize(backFile!, 'eng')
      ]);

      const combinedText = `${frontResult.data.text}\n${backResult.data.text}`.replace(/\n\s*\n/g, '\n').trim();
      const lines = combinedText.split('\n');

      let name = "Not Found";
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (/DOB[:\s]*\d{2}[\/\-]\d{2}[\/\-]\d{4}/.test(line) && i > 0) {
          const possibleName = lines[i - 1].trim();
          if (/^[A-Z ]{3,}$/.test(possibleName)) {
            name = possibleName;
            break;
          }
        }
      }

      const dobMatch = combinedText.match(/(?:DOB|Date of Birth)[:\s]*([0-9\-\/]{8,10})/i);
      const idMatch = combinedText.match(/\b\d{4}\s\d{4}\s\d{4}\b/);

      let address = "Not Found";
      const addressStart = lines.findIndex(line => /Address[:]?/i.test(line));
      if (addressStart >= 0) {
        const addressLines = lines.slice(addressStart + 1, addressStart + 4).filter(l => l.trim().length > 5);
        if (addressLines.length > 0) {
          address = addressLines.join(', ').trim();
        }
      }

      const extractedData: OCRData = {
        name,
        dob: dobMatch?.[1]?.trim() || "Not Found",
        aadhaarNumber: idMatch?.[0] || "Not Found",
        address,
        extractedText: combinedText,
      };

      setOcrData(extractedData);
      setStep3Data({
        name: extractedData.name,
        dob: extractedData.dob,
        aadhaarNumber: extractedData.aadhaarNumber,
        address: extractedData.address,
        extractedText: extractedData.extractedText, 
      });

    } catch (err: any) {
      console.error("OCR error:", err);
      setError("OCR failed. Please upload a clearer image.");
      setOcrData({
        name: "Not Found",
        dob: "Not Found",
        aadhaarNumber: "Not Found",
        address: "Not Found",
        extractedText: "OCR failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKycComparison = () => {
    if (!ocrData) {
      setError("No OCR data available for comparison");
      return;
    }

    // Get step 1 data (you'll need to implement this based on your context)
    const step1Data = getStep1Data();
    
    if (!step1Data) {
      setError("No user input data found. Please complete previous steps.");
      return;
    }

    // Prepare data for comparison
    const userInput: KycInputData = {
      name: step1Data.fullName,
      dob: step1Data.dob,
      address: "Not Available", // You might need to get this from step 2 or another source
      country: step1Data.country,
    };

    const ocrExtracted: KycInputData = {
      name: ocrData.name,
      dob: ocrData.dob,
      address: ocrData.address,
      country: "Not Available", // OCR typically doesn't extract country
    };

    // Perform comparison
    const result = compareKycData(userInput, ocrExtracted);
    setComparisonResult(result);
    setShowComparison(true);
  };

  const getMatchIcon = (isMatch: boolean) => (
    <span className={`text-lg ${isMatch ? 'text-green-500' : 'text-red-500'}`}>
      {isMatch ? '✓' : '✗'}
    </span>
  );

  const getOverallMatchStatus = () => {
    if (!comparisonResult) return null;
    
    const matches = Object.values(comparisonResult).filter(Boolean).length;
    const total = Object.values(comparisonResult).length;
    const percentage = (matches / total) * 100;
    
    return {
      matches,
      total,
      percentage,
      status: percentage >= 75 ? 'PASSED' : 'FAILED'
    };
  };

  return (
    <div className="p-8 w-full">
      <button onClick={() => router.push("/kyc/page2")} className="text-blue-600 mb-4">
        ← Back To Previous Step
      </button>
      <h1 className="font-bold text-3xl mb-4">3. Upload Documents</h1>
      <div className="italic text-gray-500 text-sm mb-6">Note: Upload clear front & back ID images</div>

      <div className="flex gap-6 mb-6">
        {/* Front Upload */}
        <div className="flex-1 bg-blue-50 rounded-xl p-4 flex flex-col items-center border border-blue-200 shadow-sm">
          <div className="flex items-center font-semibold text-gray-700 mb-2">
            <span className="mr-2"><CameraIcon /></span> ID Front
          </div>
          <div
            className="w-full h-40 border-2 border-dashed border-blue-300 rounded-lg flex flex-col items-center justify-center mb-2 cursor-pointer bg-white hover:bg-blue-100 transition"
            onClick={() => frontInputRef.current?.click()}
            onDrop={(e) => handleDrop(e, setFrontFile)}
            onDragOver={(e) => e.preventDefault()}
          >
            <span className="mb-2"><CloudIcon /></span>
            <span className="text-gray-500 text-sm">Choose or drag front image</span>
            <input
              ref={frontInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={(e) => handleFileChange(e, setFrontFile)}
            />
            {frontFile && <span className="text-xs text-green-600 mt-1">{frontFile.name}</span>}
          </div>
        </div>

        {/* Back Upload */}
        <div className="flex-1 bg-blue-50 rounded-xl p-4 flex flex-col items-center border border-blue-200 shadow-sm">
          <div className="flex items-center font-semibold text-gray-700 mb-2">
            <span className="mr-2"><DocumentIcon /></span> ID Back
          </div>
          <div
            className="w-full h-40 border-2 border-dashed border-blue-300 rounded-lg flex flex-col items-center justify-center mb-2 cursor-pointer bg-white hover:bg-blue-100 transition"
            onClick={() => backInputRef.current?.click()}
            onDrop={(e) => handleDrop(e, setBackFile)}
            onDragOver={(e) => e.preventDefault()}
          >
            <span className="mb-2"><CloudIcon /></span>
            <span className="text-gray-500 text-sm">Choose or drag back image</span>
            <input
              ref={backInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={(e) => handleFileChange(e, setBackFile)}
            />
            {backFile && <span className="text-xs text-green-600 mt-1">{backFile.name}</span>}
          </div>
        </div>
      </div>

      {loading && <div className="text-blue-600 text-sm text-center">Processing OCR...</div>}
      {error && <div className="text-red-500 text-sm text-center">{error}</div>}
      
      {ocrData && (
        <div className="bg-gray-100 p-4 rounded-lg text-left text-sm text-gray-700 mb-6">
          <h2 className="font-semibold text-lg mb-2">Extracted Details</h2>
          <div><strong>Name:</strong> {ocrData.name}</div>
          <div><strong>Date of Birth:</strong> {ocrData.dob}</div>
          <div><strong>Aadhaar Number:</strong> {ocrData.aadhaarNumber}</div>
          <div><strong>Address:</strong> {ocrData.address}</div>
          <div className="mt-4">
            <strong>Raw Text:</strong>
            <pre className="text-xs bg-white p-2 rounded mt-1">
              {ocrData.extractedText}
            </pre>
          </div>
        </div>
      )}

      {/* KYC Comparison Results */}
      {showComparison && comparisonResult && (
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 mb-6">
          <h2 className="font-bold text-xl mb-4">KYC Verification Results</h2>
          
          {/* Overall Status */}
          {(() => {
            const status = getOverallMatchStatus();
            return status ? (
              <div className={`text-center p-4 rounded-lg mb-4 ${
                status.status === 'PASSED' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className={`text-2xl font-bold ${
                  status.status === 'PASSED' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {status.status}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {status.matches}/{status.total} fields matched ({status.percentage.toFixed(0)}%)
                </div>
              </div>
            ) : null;
          })()}

          {/* Detailed Comparison */}
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">Name Match:</span>
              <div className="flex items-center gap-2">
                {getMatchIcon(comparisonResult.nameMatch)}
                <span className={comparisonResult.nameMatch ? 'text-green-600' : 'text-red-600'}>
                  {comparisonResult.nameMatch ? 'Match' : 'No Match'}
                </span>
              </div>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">Date of Birth Match:</span>
              <div className="flex items-center gap-2">
                {getMatchIcon(comparisonResult.dobMatch)}
                <span className={comparisonResult.dobMatch ? 'text-green-600' : 'text-red-600'}>
                  {comparisonResult.dobMatch ? 'Match' : 'No Match'}
                </span>
              </div>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">Address Match:</span>
              <div className="flex items-center gap-2">
                {getMatchIcon(comparisonResult.addressMatch)}
                <span className={comparisonResult.addressMatch ? 'text-green-600' : 'text-red-600'}>
                  {comparisonResult.addressMatch ? 'Match' : 'No Match'}
                </span>
              </div>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">Country Match:</span>
              <div className="flex items-center gap-2">
                {getMatchIcon(comparisonResult.countryMatch)}
                <span className={comparisonResult.countryMatch ? 'text-green-600' : 'text-red-600'}>
                  {comparisonResult.countryMatch ? 'Match' : 'No Match'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {isFormValid && ocrData && !showComparison && (
          <button
            onClick={handleKycComparison}
            className="w-full py-3 rounded-full text-lg font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] shadow transition"
          >
            Verify KYC Data
          </button>
        )}

        {showComparison && (
          <button
            onClick={() => setShowComparison(false)}
            className="w-full py-3 rounded-full text-lg font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 shadow transition"
          >
            Hide Verification Results
          </button>
        )}

        {!isFormValid && (
          <div className="text-red-500 text-sm text-center">
            Please upload both front and back images correctly.
          </div>
        )}
      </div>
    </div>
  );
};

export default KycRightPanelStep3;