// KYC Hash utility for frontend
// Note: In a production environment, you should use a more secure hashing method
// and potentially move this to the backend for security reasons

interface KycHashData {
  // Step 1 data
  fullName: string;
  dob: string;
  country: string;
  email: string;
  
  // Step 2 data
  govIdType?: string;
  govIdNumber?: string;
  addressHash?: string;
  
  // Additional metadata
  walletAddress?: string;
}

// Simple hash function using Web Crypto API (browser-compatible)
async function createWebHash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Function to create hash from KYC data
export async function createKycHash(kycData: KycHashData): Promise<string> {
  // Concatenate all KYC information in a specific order for consistency
  const dataString = 
    (kycData.fullName || '') + 
    (kycData.dob || '') + 
    (kycData.country || '') + 
    (kycData.email || '') + 
    (kycData.govIdType || '') + 
    (kycData.govIdNumber || '') + 
    (kycData.addressHash || '') +
    (kycData.walletAddress || '');

  // Create SHA256 hash using Web Crypto API
  const hash = await createWebHash(dataString);
  
  console.log('Generated KYC hash:', hash);
  console.log('Input data:', kycData);
  
  return hash;
}

// Function to create hash from individual fields
export async function createFieldHash(field: string): Promise<string> {
  return await createWebHash(field);
}

// Export the interface
export type { KycHashData };
