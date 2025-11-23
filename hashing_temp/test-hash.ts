import { createKycHash, createSimpleHash, type KycData } from './hash.js';

console.log('=== Testing Hash Functions ===\n');

// Test 1: Simple Hash Function
console.log('1. Testing Simple Hash Function:');
const name = "John Doe";
const dob = "1990-01-01";
const tbc = "United States";

const simpleHash = createSimpleHash(name, dob, tbc);
console.log(`Simple Hash Result: ${simpleHash}\n`);

// Test 2: KYC Hash Function
console.log('2. Testing KYC Hash Function:');
const kycData: KycData = {
  fullName: "John Doe",
  dob: "1990-01-01",
  country: "United States", 
  email: "john.doe@example.com"
};

const kycHash = createKycHash(kycData);
console.log(`KYC Hash Result: ${kycHash}\n`);

// Test 3: Different data to verify hash changes
console.log('3. Testing with different data:');
const differentKycData: KycData = {
  fullName: "Jane Smith",
  dob: "1985-12-15",
  country: "Canada",
  email: "jane.smith@example.com"
};

const differentHash = createKycHash(differentKycData);
console.log(`Different KYC Hash Result: ${differentHash}\n`);

// Test 4: Same data to verify consistency
console.log('4. Testing hash consistency with same data:');
const sameKycData: KycData = {
  fullName: "John Doe",
  dob: "1990-01-01", 
  country: "United States",
  email: "john.doe@example.com"
};

const consistentHash = createKycHash(sameKycData);
console.log(`Consistent Hash Result: ${consistentHash}`);
console.log(`Hashes match: ${kycHash === consistentHash ? '✅ YES' : '❌ NO'}\n`);

console.log('=== Test Summary ===');
console.log(`Simple Hash (${name}+${dob}+${tbc}): ${simpleHash}`);
console.log(`KYC Hash (John Doe data): ${kycHash}`);
console.log(`Different KYC Hash (Jane Smith data): ${differentHash}`);
console.log(`Hash lengths: Simple=${simpleHash.length}, KYC=${kycHash.length}`);
