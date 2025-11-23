import crypto from 'crypto';

// Interface for KYC data structure
interface KycData {
  // Step 1 data only
  fullName: string;
  dob: string;
  country: string;
  email: string;
}

// Function to create hash from KYC data
export function createKycHash(kycData: KycData): string {
  // Concatenate only Step 1 KYC information in a specific order for consistency
  const dataString = 
    kycData.fullName + 
    kycData.dob + 
    kycData.country + 
    kycData.email;

  // Create SHA256 hash
  const hash = crypto.createHash('sha256').update(dataString).digest('hex');
  
  console.log('Generated KYC hash:', hash);
  console.log('Input data:', kycData);
  
  return hash;
}

// Function to create hash from individual components (for backward compatibility)
export function createSimpleHash(name: string, dob: string, tbc: string): string {
  const hash = crypto.createHash('sha256').update(name + dob + tbc).digest('hex');
  console.log('Generated simple hash:', hash);
  return hash;
}

// Example usage with sample data
const sampleKycData: KycData = {
  fullName: "John Doe",
  dob: "1990-01-01",
  country: "United States",
  email: "john.doe@example.com"
};

// Export sample hash for testing
export const sampleHash = createKycHash(sampleKycData);

// Export the interface and functions
export type { KycData };
