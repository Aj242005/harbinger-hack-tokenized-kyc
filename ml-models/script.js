// contains face verification logic using face-api.js
console.log("faceapi loaded:", faceapi);

const idImage = document.getElementById("idImage");
const startWebcamButton = document.getElementById('startWebcam');
const webcam = document.getElementById("webcam");
const verifyBtn = document.getElementById("verifyBtn");
const result = document.getElementById("result");
let idDescriptor = null;

// face match status for KYC
window.faceMatched = false;

// Load face-api models
Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri("models"),
  faceapi.nets.faceLandmark68Net.loadFromUri("models"),
  faceapi.nets.faceRecognitionNet.loadFromUri("models")
])
.then(() => {
  console.log("✅ All face-api models loaded");
  
  console.log("faceapi status:");
  console.log("TinyFaceDetector loaded:", !!faceapi.nets.tinyFaceDetector.params);
  console.log("FaceLandmark68Net loaded:", !!faceapi.nets.faceLandmark68Net.params);
  console.log("FaceRecognitionNet loaded:", !!faceapi.nets.faceRecognitionNet.params);

  startVideo();
});


function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      webcam.srcObject = stream;
    })
    .catch(err => console.error("Webcam error:", err));
}

// Handle ID image upload
document.getElementById("idImageInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return alert("Please upload an image");
//   extractOCRText(file);

  const url = URL.createObjectURL(file);
  idImage.src = url;

  idImage.onload = async () => {
    console.log("ID image loaded");

    const detection = await faceapi
      .detectSingleFace(idImage, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      result.innerText = "No face found in ID image.";
      idDescriptor = null;
      return;
    }

    const faceBox = detection.detection.box;
    const faceCanvas = await faceapi.extractFaces(idImage, [faceBox]);

    if (faceCanvas.length > 0) {
      // to show cropped face on page
      const existing = document.getElementById("croppedFace");
      if (existing) existing.remove();
      faceCanvas[0].id = "croppedFace";
      document.body.appendChild(faceCanvas[0]);

      idDescriptor = detection.descriptor;
      console.log("ID face descriptor set");
      result.innerText = "✅ ID face extracted successfully";
    } else {
      result.innerText = "Could not extract face region.";
      idDescriptor = null;
    }
  };
});

// Start webcam on button click
document.addEventListener('DOMContentLoaded', async () => {
    const startWebcamButton = document.getElementById('startWebcam');
    const webcam = document.getElementById('webcam');
    const verifyBtn = document.getElementById('verifyBtn');
    const result = document.getElementById('result');
    const idImageInput = document.getElementById('idImageInput');
    const idImage = document.getElementById('idImage');
    
    // Initialize face-api.js
    console.log('Loading face detection models...');
    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri('./models'),
            faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
            faceapi.nets.faceRecognitionNet.loadFromUri('./models')
        ]);
        console.log('✅ All face-api models loaded');
        // Log model status
        console.log('faceapi status:');
        console.log('TinyFaceDetector loaded:', faceapi.nets.tinyFaceDetector.isLoaded);
        console.log('FaceLandmark68Net loaded:', faceapi.nets.faceLandmark68Net.isLoaded);
        console.log('FaceRecognitionNet loaded:', faceapi.nets.faceRecognitionNet.isLoaded);
    } catch (err) {
        console.error('Error loading models:', err);
        result.innerText = 'Error loading face detection models';
        return;
    }

    // Handle ID image upload with better state tracking
    let idImageDescriptor = null;

    idImageInput.addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            const imageFile = e.target.files[0];
            try {
                // Create a URL for the image
                const imageUrl = URL.createObjectURL(imageFile);
                idImage.src = imageUrl;

                // Wait for image to load
                await new Promise((resolve) => {
                    idImage.onload = () => {
                        console.log('ID image loaded, size:', idImage.width, 'x', idImage.height);
                        resolve();
                    };
                });

                // Detect face in ID image
                console.log('Starting face detection...');
                const detection = await faceapi
                    .detectSingleFace(idImage, new faceapi.TinyFaceDetectorOptions())
                    .withFaceLandmarks()
                    .withFaceDescriptor();

                if (detection) {
                    idImageDescriptor = detection.descriptor;
                    console.log('Face detected in ID:', detection);
                    result.innerText = '✅ ID photo processed successfully';
                } else {
                    console.log('No face detected in ID photo');
                    result.innerText = '❌ No face detected in ID photo';
                    idImageDescriptor = null;
                }

                // Cleanup
                URL.revokeObjectURL(imageUrl);
            } catch (err) {
                console.error('Error processing ID:', err);
                result.innerText = '❌ Error processing ID photo';
                idImageDescriptor = null;
            }
        }
    });

    // Verify faces with better checks
    verifyBtn.addEventListener('click', async () => {
        console.log('Starting verification...', {
            hasDescriptor: !!idImageDescriptor,
            descriptorLength: idImageDescriptor?.length
        });

        if (!idImageDescriptor) {
            result.innerText = 'Please upload a valid ID photo with a face';
            return;
        }

        try {
            const detection = await faceapi
                .detectSingleFace(webcam, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (detection) {
                const distance = faceapi.euclideanDistance(idImageDescriptor, detection.descriptor);
                const threshold = 0.6;
                const isMatch = distance < threshold;

                window.faceMatched = isMatch;

                result.innerText = isMatch 
                    ? `Match ✅ (Confidence: ${((1 - distance) * 100).toFixed(2)}%)` 
                    : `No Match ❌ (Distance: ${distance.toFixed(2)})`;
            } else {
                result.innerText = 'No face detected in webcam';
                window.faceMatched = false;
            }
        } catch (err) {
            console.error('Error during verification:', err);
            result.innerText = 'Error during face verification';
            window.faceMatched = false;
        }
    });

    // Handle webcam start
    startWebcamButton.addEventListener('click', async () => {
        console.log('Requesting webcam access...');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: true 
            });
            webcam.srcObject = stream;
            webcam.style.display = 'block';
            verifyBtn.disabled = false;
            startWebcamButton.disabled = true;
            console.log('Webcam access granted');   
        } catch (err) {
            console.error('Error accessing webcam:', err);
            result.innerText = 'Error: Could not access webcam. Please ensure you have granted camera permissions.';
        }
    });
});