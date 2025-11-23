let ocrText = "";

document.addEventListener("DOMContentLoaded", () => {
  // Extract OCR from uploaded image using Tesseract.js
  function extractOCRText(imageFile) {
    const output = document.getElementById("ocrOutput");
    output.innerText = "Reading...";

    Tesseract.recognize(imageFile, 'eng', {
      logger: m => console.log(m)
    })
      .then(({ data: { text } }) => {
        console.log("OCR Result:\n", text);
        ocrText = text;
        output.innerText = `Extracted Text:\n\n${text}`;
      })
      .catch(err => {
        console.error("❌ Tesseract error:", err);
        output.innerText = "❌ OCR failed.";
      });
  }

  // Extract DOB using regex from OCR text
  function extractDOBFromOCR(text) {
    const regex = /(\d{2}[\/\-]\d{2}[\/\-]\d{4})/g;
    const matches = text.match(regex);
    return matches ? matches[0] : "";
  }

  // Normalize text before comparison
  function normalizeText(text) {
    return text
      .replace(/[^\x20-\x7E]/g, '')       // Remove non-ASCII
      .replace(/[^a-zA-Z0-9/ ]/g, '')     // Remove unwanted symbols
      .replace(/\s+/g, ' ')               // Normalize whitespace
      .trim()
      .toLowerCase();
  }

  // Compute match score based on text similarity
  function computeMatch(userValue, ocrText) {
    const cleanedUserValue = normalizeText(userValue);
    const lines = ocrText.split('\n');
    let maxScore = 0;

    for (let rawLine of lines) {
      const cleanedLine = normalizeText(rawLine);
      if (cleanedLine.includes(cleanedUserValue)) return "100.00";
      const score = stringSimilarity(cleanedUserValue, cleanedLine);
      if (score > maxScore) maxScore = score;
    }

    return (maxScore * 100).toFixed(2);
  }

  // Calculate string similarity using edit distance
  function stringSimilarity(s1, s2) {
    let longer = s1.length > s2.length ? s1 : s2;
    let shorter = s1.length > s2.length ? s2 : s1;
    let longerLength = longer.length;
    if (longerLength === 0) return 1.0;
    return (longerLength - editDistance(longer, shorter)) / parseFloat(longerLength);
  }

  function editDistance(s1, s2) {
    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
  }

  // Extract OCR when submit button is clicked
  document.getElementById("extractBtn").addEventListener("click", () => {
    const fileInput = document.getElementById("idImageInput");
    if (!fileInput.files[0]) {
      alert("Please upload an ID image first");
      return;
    }
    console.log("Submit Details clicked. Extracting OCR...");
    extractOCRText(fileInput.files[0]);
  });

  // Verify KYC button clicked
  document.getElementById("compareBtn").addEventListener("click", () => {
    if (!ocrText) {
      alert("Please extract OCR text first");
      return;
    }

    const name = document.getElementById("userName").value;
    const dob = document.getElementById("userDob").value;
    const idNumber = document.getElementById("userIdNumber").value;

    console.log("Verifying user input with OCR data...");
    const extractedDob = extractDOBFromOCR(ocrText);
    console.log("Extracted DOB:", extractedDob);

    const dobMatch = normalizeText(extractedDob) === normalizeText(dob)
      ? "100.00"
      : computeMatch(dob, ocrText);

    const results = {
      name: computeMatch(name, ocrText),
      dob: dobMatch,
      id: computeMatch(idNumber, ocrText)
    };

    console.log("✅ Match Results:", results);

    document.getElementById("compareResult").innerHTML = `
      Name Match: ${results.name}%<br>
      DOB Match: ${results.dob}%<br>
      ID Number Match: ${results.id}%
    `;

    const faceMatched = window.faceMatched || false;

    const kycStatus = (results.name >= 90 && results.dob >= 90 && results.id >= 90 && faceMatched)
      ? "✅ KYC VERIFIED (Face + OCR)"
      : "❌ KYC NOT VERIFIED (Mismatch in Face or Details)";


    document.getElementById("kycStatus").innerText = kycStatus;
  });

  // Expose OCR function globally if needed in script.js
  // window.extractOCRText = extractOCRText;
});
