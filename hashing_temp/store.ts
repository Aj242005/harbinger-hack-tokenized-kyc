import { config } from 'dotenv';
import { getFullnodeUrl, SuiClient } from '@mysten/sui.js/client';
import { fromB64 } from '@mysten/bcs';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { createKycHash, type KycData } from './hash.js';
import { promises as fs } from 'fs';
import { execSync } from 'child_process';

config();

// Type definitions
interface StoreResult {
  success: boolean;
  message: string;
  original: number; // 0 = duplicate, 1 = new, 2 = error
  blobId?: string;
}

interface WalrusConfig {
  epochs?: number;
  tempFilePath?: string;
}

// Environment variables
const PRIVATE_KEY_B64 = process.env.PRIVATE_KEY_B64;

if (!PRIVATE_KEY_B64) {
  throw new Error('PRIVATE_KEY_B64 environment variable is required');
}

const keypair = Ed25519Keypair.fromSecretKey(fromB64(PRIVATE_KEY_B64).slice(1));
const suiClient = new SuiClient({ url: getFullnodeUrl('testnet') });

// Function to store KYC hash in Walrus
export async function storeKycHashInWalrus(
  kycData: KycData, 
  config: WalrusConfig = {}
): Promise<StoreResult> {
  const { epochs = 5, tempFilePath = '/tmp/kyc_hash_data.txt' } = config;
  
  try {
    // Generate hash from KYC data
    const hash = createKycHash(kycData);
    console.log('📝 Generated KYC hash for storage:', hash);
    
    // Write hash to temporary file
    await fs.writeFile(tempFilePath, hash);
    console.log('💾 Hash written to temporary file');
    
    // Store in Walrus
    const result = execSync(
      `walrus store ${tempFilePath} --epochs ${epochs}`,
      { encoding: 'utf8' }
    );
    
    const normalized = result.toLowerCase();
    
    if (normalized.includes('no blobs were modified') || normalized.includes('already available and certified')) {
      console.log('🟨 Duplicate: Blob already stored and certified');
      return {
        success: true,
        message: 'Blob already stored and certified',
        original: 0
      };
    } else {
      console.log('✅ New blob stored successfully');
      console.log(result);
      
      // Extract blob ID from result if possible
      const blobIdMatch = result.match(/blob id: ([a-zA-Z0-9]+)/i);
      const blobId = blobIdMatch ? blobIdMatch[1] : undefined;
      
      return {
        success: true,
        message: 'New blob stored successfully',
        original: 1,
        blobId
      };
    }
  } catch (error) {
    console.error('❌ Error storing in Walrus:', error);
    return {
      success: false,
      message: `Error storing in Walrus: ${error instanceof Error ? error.message : 'Unknown error'}`,
      original: 2
    };
  } finally {
    // Clean up temporary file
    try {
      await fs.unlink(tempFilePath);
      console.log('🧹 Temporary file cleaned up');
    } catch (cleanupError) {
      console.warn('⚠️ Failed to cleanup temporary file:', cleanupError);
    }
  }
}

// Function to store raw hash string in Walrus
export async function storeHashInWalrus(
  hash: string, 
  config: WalrusConfig = {}
): Promise<StoreResult> {
  const { epochs = 5, tempFilePath = '/tmp/hash_data.txt' } = config;
  
  try {
    console.log('📝 Storing hash in Walrus:', hash);
    
    // Write hash to temporary file
    await fs.writeFile(tempFilePath, hash);
    console.log('💾 Hash written to temporary file');
    
    // Store in Walrus
    const result = execSync(
      `walrus store ${tempFilePath} --epochs ${epochs}`,
      { encoding: 'utf8' }
    );
    
    const normalized = result.toLowerCase();
    
    if (normalized.includes('no blobs were modified') || normalized.includes('already available and certified')) {
      console.log('🟨 Duplicate: Blob already stored and certified');
      return {
        success: true,
        message: 'Blob already stored and certified',
        original: 0
      };
    } else {
      console.log('✅ New blob stored successfully');
      console.log(result);
      
      // Extract blob ID from result if possible
      const blobIdMatch = result.match(/blob id: ([a-zA-Z0-9]+)/i);
      const blobId = blobIdMatch ? blobIdMatch[1] : undefined;
      
      return {
        success: true,
        message: 'New blob stored successfully',
        original: 1,
        blobId
      };
    }
  } catch (error) {
    console.error('❌ Error storing in Walrus:', error);
    return {
      success: false,
      message: `Error storing in Walrus: ${error instanceof Error ? error.message : 'Unknown error'}`,
      original: 2
    };
  } finally {
    // Clean up temporary file
    try {
      await fs.unlink(tempFilePath);
      console.log('🧹 Temporary file cleaned up');
    } catch (cleanupError) {
      console.warn('⚠️ Failed to cleanup temporary file:', cleanupError);
    }
  }
}

// Export types and client for external use
export type { StoreResult, WalrusConfig };
export { suiClient, keypair };

// Main function for testing (similar to original)
const main = async () => {
  const sampleKycData: KycData = {
    fullName: "John Doe",
    dob: "1990-01-01",
    country: "United States",
    email: "john.doe@example.com"
  };
  
  const result = await storeKycHashInWalrus(sampleKycData);
  console.log('Final result:', result);
  
  return result;
};

// Run main function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
