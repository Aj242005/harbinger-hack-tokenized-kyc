// Test file for KYC hash functionality
import { createKycHash, type KycHashData } from './src/utils/kycHash.js';

async function testKycHash() {
  console.log('Testing KYC Hash functionality...\n');

  const testData: KycHashData = {
    fullName: "John Doe",
    dob: "1990-01-01", 
    country: "United States",
    email: "john.doe@example.com",
    govIdType: "Passport",
    govIdNumber: "P123456789",
    addressHash: "address_hash_123",
    walletAddress: "0x1234567890abcdef"
  };

  try {
    const hash = await createKycHash(testData);
    console.log('✅ KYC Hash generated successfully!');
    console.log('Hash:', hash);
    console.log('Hash length:', hash.length, 'characters');
    console.log('\nTest data used:');
    console.log(JSON.stringify(testData, null, 2));
  } catch (error) {
    console.error('❌ Error generating hash:', error);
  }
}

testKycHash();
