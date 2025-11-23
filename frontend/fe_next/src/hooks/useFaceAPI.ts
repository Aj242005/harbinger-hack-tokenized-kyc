import * as faceapi from 'face-api.js';

export const loadModels = async () => {
  const MODEL_URL = '/models'; 
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
  ]);
};

export const getFaceDescriptor = async (image: HTMLImageElement | HTMLCanvasElement | Blob) => {
  const input = await faceapi.bufferToImage(image instanceof Blob ? await blobToFile(image) : image);

  const detection = await faceapi
    .detectSingleFace(input, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    throw new Error('No face detected');
  }

  return detection.descriptor;
};

export const compareFaceDescriptors = (desc1: Float32Array, desc2: Float32Array, threshold = 0.6) => {
  const distance = faceapi.euclideanDistance(desc1, desc2);
  return {
    isMatch: distance < threshold,
    distance,
  };
};

const blobToFile = async (blob: Blob): Promise<File> => {
  return new File([blob], 'captured.jpg', { type: blob.type });
};
