'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as tf from '@tensorflow/tfjs';
import * as faceapi from 'face-api.js';

interface ExtractedFaceData {
  image: string;
  descriptor: Float32Array;
  timestamp: number;
  fileName: string;
}

interface FaceComparisonData {
  extractedFace: string;
  inputImage: string;
  extractedDescriptor: Float32Array;
}

const KycRightPanelIdFaceExtractor: React.FC = () => {
  const [faceImageData, setFaceImageData] = useState<string | null>(null);
  const [originalImageData, setOriginalImageData] = useState<string | null>(null);
  const [faceDescriptor, setFaceDescriptor] = useState<Float32Array | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = '/models/';

      try {
        tf.disposeVariables();
        await tf.setBackend('cpu');
        await tf.ready();
        console.log('✅ TF backend ready:', tf.getBackend());

        await new Promise(resolve => setTimeout(resolve, 100));

        console.log('Loading face detection models...');
        
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        console.log('✅ TinyFaceDetector loaded');
        await new Promise(resolve => setTimeout(resolve, 50));
        
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        console.log('✅ FaceLandmark68Net loaded');
        await new Promise(resolve => setTimeout(resolve, 50));
        
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        console.log('✅ FaceRecognitionNet loaded');
        await new Promise(resolve => setTimeout(resolve, 50));

        if (faceapi.nets.tinyFaceDetector.isLoaded && 
            faceapi.nets.faceLandmark68Net.isLoaded && 
            faceapi.nets.faceRecognitionNet.isLoaded) {
          setModelsLoaded(true);
          console.log('✅ All face-api.js models loaded successfully');
        } else {
          throw new Error('Some models failed to load properly');
        }
      } catch (err) {
        console.error('❌ Model loading error:', err);
        alert('Failed to load face recognition models. Please refresh the page.');
      }
    };

    loadModels();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!modelsLoaded || isProcessing) {
      alert('Please wait, models are still loading or processing...');
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const imageUrl = reader.result as string;
      setOriginalImageData(imageUrl);

      const img = new Image();
      img.src = imageUrl;

      img.onload = async () => {
        try {
          if (img.width === 0 || img.height === 0) {
            throw new Error('Invalid image dimensions');
          }

          console.log('Processing image:', img.width, 'x', img.height);

          let detection;
          await tf.engine().startScope();
          try {
            const tensor = tf.browser.fromPixels(img);
            detection = await faceapi
              .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions({
                inputSize: 320,
                scoreThreshold: 0.3
              }))
              .withFaceLandmarks()
              .withFaceDescriptor();
            tensor.dispose();
          } finally {
            tf.engine().endScope();
          }

          if (!detection?.detection) {
            alert('❌ No face detected. Please try with a clearer image.');
            setIsProcessing(false);
            return;
          }

          const box = detection.detection.box;
          const canvas = canvasRef.current!;
          canvas.width = Math.max(box.width, 1);
          canvas.height = Math.max(box.height, 1);

          const ctx = canvas.getContext('2d')!;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, box.x, box.y, box.width, box.height, 0, 0, box.width, box.height);

          const faceDataUrl = canvas.toDataURL('image/jpeg', 0.8);
          setFaceImageData(faceDataUrl);
          setFaceDescriptor(detection.descriptor);

          const extractedData: ExtractedFaceData = {
            image: faceDataUrl,
            descriptor: detection.descriptor,
            timestamp: Date.now(),
            fileName: file.name,
          };

          localStorage.setItem(
            'kycFaceData',
            JSON.stringify({
              ...extractedData,
              descriptor: Array.from(extractedData.descriptor),
            })
          );

          window.dispatchEvent(new CustomEvent('faceExtracted', { detail: extractedData }));
          console.log('✅ Face extracted successfully');
        } catch (err) {
          console.error('❌ Face extraction failed:', err);
          alert('Error processing image. Please try with a different image.');
        } finally {
          setIsProcessing(false);
        }
      };

      img.onerror = () => {
        console.error('❌ Failed to load image');
        alert('Failed to load image. Please try with a different file.');
        setIsProcessing(false);
      };
    };

    reader.onerror = () => {
      console.error('❌ Failed to read file');
      alert('Failed to read file. Please try again.');
      setIsProcessing(false);
    };

    reader.readAsDataURL(file);
  };

  const sendToFaceAPIHook = () => {
    if (!faceImageData || !originalImageData || !faceDescriptor) {
      alert('Missing face data');
      return;
    }

    const comparisonData: FaceComparisonData = {
      extractedFace: faceImageData,
      inputImage: originalImageData,
      extractedDescriptor: faceDescriptor,
    };

    localStorage.setItem(
      'faceComparisonData',
      JSON.stringify({
        ...comparisonData,
        extractedDescriptor: Array.from(faceDescriptor),
      })
    );

    window.dispatchEvent(new CustomEvent('faceComparisonReady', { detail: comparisonData }));
    router.push('/kyc/page4');
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Upload ID Image</h2>

      <input
        type="file"
        accept="image/png, image/jpeg"
        onChange={handleFileChange}
        disabled={!modelsLoaded || isProcessing}
        className={`mb-4 block w-full text-sm text-gray-500 ${
          !modelsLoaded || isProcessing ? 'opacity-50 cursor-not-allowed' : ''
        } file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100`}
      />

      {!modelsLoaded && (
        <p className="text-sm text-gray-500 italic mb-4">Loading face recognition models...</p>
      )}

      {isProcessing && (
        <p className="text-sm text-blue-600 italic mb-4">Processing image...</p>
      )}

      {originalImageData && (
        <div className="mb-4">
          <p className="font-semibold text-blue-600 mb-1">Original Uploaded Image:</p>
          <img
            src={originalImageData}
            alt="Original"
            className="w-60 h-auto rounded border shadow mb-4"
          />
        </div>
      )}

      {faceImageData && (
        <div className="mb-6">
          <p className="font-semibold text-green-600 mb-1">Extracted Face:</p>
          <img
            src={faceImageData}
            alt="Extracted Face"
            className="w-40 h-auto rounded border shadow mb-4"
          />
          <button
            onClick={sendToFaceAPIHook}
            className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm"
            disabled={isProcessing}
          >
            Send for Comparison
          </button>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default KycRightPanelIdFaceExtractor;