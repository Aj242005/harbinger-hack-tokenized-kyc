"use client";
import React from 'react';
import { useRouter } from 'next/navigation';

interface KycRightPanelStep4Props {
  setShowModal: (show: boolean) => void;
  setShowQRModal: (show: boolean) => void;
  onBackToPersonalInfo: () => void;
}

const KycRightPanelStep4: React.FC<KycRightPanelStep4Props> = ({ setShowModal, setShowQRModal, onBackToPersonalInfo }) => {
  const router = useRouter();

  return (
    <div className="p-8 w-full">
      <button 
        onClick={() => router.push('/kyc/page3')}
        className="border border-gray-400 rounded-full px-6 py-2 bg-white mb-6 cursor-pointer text-gray-700 hover:bg-gray-100 transition flex items-center"
      >
        <span className="mr-2">←</span> Back To Personal Information
      </button>

      <h1 className="font-bold text-3xl mb-4">4. Take Selfie</h1>

      <div className="mb-6">
        <span className="font-semibold text-gray-700">Instructions</span>
        <ul className="list-disc ml-6 mt-2 text-gray-600 text-base">
          <li>Look straight at the camera</li>
          <li>Ensure your face is well-lit and fully visible</li>
          <li>Avoid wearing sunglasses, hats, or masks</li>
          <li>Use a plain background if possible</li>
          <li>Hold still — no blurry shots!</li>
        </ul>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <button
          className="flex items-center justify-center gap-2 w-full bg-[#0066FF] text-white font-semibold py-3 rounded-full text-lg shadow hover:bg-[#0052CC] transition"
          onClick={() => setShowModal(true)}
        >
          <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9.5C10.374 9.5 9 10.874 9 12.5C9 14.126 10.374 15.5 12 15.5C13.626 15.5 15 14.126 15 12.5C15 10.874 13.626 9.5 12 9.5Z" fill="white"/>
            <path d="M20 5.5H17.414L14.707 2.793C14.6143 2.69996 14.5041 2.62617 14.3828 2.57589C14.2614 2.5256 14.1313 2.49981 14 2.5H10C9.86866 2.49981 9.73857 2.5256 9.61724 2.57589C9.4959 2.62617 9.38571 2.69996 9.293 2.793L6.586 5.5H4C2.897 5.5 2 6.397 2 7.5V18.5C2 19.603 2.897 20.5 4 20.5H20C21.103 20.5 22 19.603 22 18.5V7.5C22 6.397 21.103 5.5 20 5.5ZM12 17.5C9.29 17.5 7 15.21 7 12.5C7 9.79 9.29 7.5 12 7.5C14.71 7.5 17 9.79 17 12.5C17 15.21 14.71 17.5 12 17.5Z" fill="white"/>
          </svg>
          Open Camera
        </button>

        <button
          className="flex items-center justify-center gap-2 w-full bg-[#FFB800] text-white font-semibold py-3 rounded-full text-lg shadow hover:bg-[#E6A600] transition"
          onClick={() => setShowQRModal(true)}
        >
          <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 2.5H7C5.897 2.5 5 3.397 5 4.5V20.5C5 21.603 5.897 22.5 7 22.5H17C18.103 22.5 19 21.603 19 20.5V4.5C19 3.397 18.103 2.5 17 2.5ZM7 17.499V5.5H17L17.002 17.499H7Z" fill="white"/>
          </svg>
          Open Camera On Your Phone
        </button>
      </div>

      <div className="text-gray-600 text-sm">
        <span className="font-semibold">Note :</span> Your photo will be securely used only for identity verification purposes.
      </div>
    </div>
  );
};

export default KycRightPanelStep4;