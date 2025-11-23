'use client'
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import KycLeftPanel from '@/components/kyc/KycLeftPanel';
import KycRightPanelStep4 from '@/components/kyc/KycRightPanelStep4';
import FaceCompareComponent from '../../../components/kyc/FaceCompareComponent';


const KycPage4: React.FC = () => {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleBackToPersonalInfo = () => {
    router.push('/kyc/page3');
  };

  useEffect(() => {
    if (showModal) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((mediaStream) => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        })
        .catch((err) => {
          console.error("Error accessing camera:", err);
          alert("Unable to access camera. Please ensure you have granted camera permissions.");
        });
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
  }, [showModal]);

  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            setCapturedBlob(blob); // store image in memory
            setShowModal(false);   // close modal after capture
          }
        }, 'image/jpeg');
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 border-2 border-gray-200">
      {/* Camera Modal Popup */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
          <div className="flex flex-col items-center w-full">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 mt-8 text-center">
              Position your face clearly within the frame
            </h2>
            <div className="rounded-full border-4 border-primary-600 overflow-hidden w-80 h-80 flex items-center justify-center bg-white mb-8">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-8 items-center">
              <button
                className="flex flex-col items-center justify-center bg-primary-600 text-white rounded-full w-20 h-20 text-3xl shadow hover:bg-primary-700 transition"
                onClick={handleCapture}
              >
                <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 9.5C10.374 9.5 9 10.874 9 12.5C9 14.126 10.374 15.5 12 15.5C13.626 15.5 15 14.126 15 12.5C15 10.874 13.626 9.5 12 9.5Z" fill="white"/>
                  <path d="M20 5.5H17.414L14.707 2.793C14.6143 2.69996 14.5041 2.62617 14.3828 2.57589C14.2614 2.5256 14.1313 2.49981 14 2.5H10C9.86866 2.49981 9.73857 2.5256 9.61724 2.57589C9.4959 2.62617 9.38571 2.69996 9.293 2.793L6.586 5.5H4C2.897 5.5 2 6.397 2 7.5V18.5C2 19.603 2.897 20.5 4 20.5H20C21.103 20.5 22 19.603 22 18.5V7.5C22 6.397 21.103 5.5 20 5.5ZM12 17.5C9.29 17.5 7 15.21 7 12.5C7 9.79 9.29 7.5 12 7.5C14.71 7.5 17 9.79 17 12.5C17 15.21 14.71 17.5 12 17.5Z" fill="white"/>
                </svg>
                <span className="text-base font-medium mt-2">Capture</span>
              </button>
              <button
                className="flex flex-col items-center justify-center bg-gray-400 text-white rounded-full w-20 h-20 text-3xl shadow hover:bg-gray-500 transition"
                onClick={() => setShowModal(false)}
              >
                <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 2.5H7C5.897 2.5 5 3.397 5 4.5V20.5C5 21.603 5.897 22.5 7 22.5H17C18.103 22.5 19 21.603 19 20.5V4.5C19 3.397 18.103 2.5 17 2.5ZM7 17.499V5.5H17L17.002 17.499H7Z" fill="white"/>
                </svg>
                <span className="text-base font-medium mt-2">Cancel</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal Popup */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black bg-opacity-70">
          <div className="flex flex-col items-center">
            <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center">
              <img src="/qr-placeholder.png" alt="QR Code" className="w-64 h-64 mb-6" />
              <p className="text-white text-2xl font-semibold text-center mt-4">
                Scan the QR code from your phone to use<br />the camera through your phone
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex-1 bg-white border-r-2 border-gray-200 flex flex-col justify-center">
        <KycLeftPanel />
      </div>
      <div className="flex-1 bg-white flex flex-col justify-center">
        <KycRightPanelStep4 
          setShowModal={setShowModal} 
          setShowQRModal={setShowQRModal} 
          onBackToPersonalInfo={handleBackToPersonalInfo}
        />

    
        {capturedBlob && (
          <div className="mt-6 px-4">
            <h3 className="text-lg font-semibold mb-2">Preview Captured Image:</h3>
            <img
              src={URL.createObjectURL(capturedBlob)}
              alt="Captured"
              className="w-48 h-auto border rounded"
            />
          </div>
        )}

        {capturedBlob && <FaceCompareComponent capturedBlob={capturedBlob} />}

      </div>
    </div>
  );
};

export default KycPage4;
