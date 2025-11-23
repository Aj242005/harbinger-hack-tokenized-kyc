import { config } from 'dotenv';
import { getFullnodeUrl, SuiClient } from '@mysten/sui.js/client';
import { fromB64 } from '@mysten/bcs';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { hash } from './hash.js';

config();

const PRIVATE_KEY_B64 = process.env.PRIVATE_KEY_B64;
const keypair = Ed25519Keypair.fromSecretKey(fromB64(PRIVATE_KEY_B64).slice(1));
const suiClient = new SuiClient({ url: getFullnodeUrl('testnet') });
const original = 1;
const main = async () => {
  const fs = await import('fs');
  const { execSync } = await import('child_process');
  fs.writeFileSync('/tmp/hash_data.txt', hash);

  try {
    const result = execSync(
      'walrus store /tmp/hash_data.txt --epochs 5',
      { encoding: 'utf8' }
    );

    const normalized = result.toLowerCase();

    if (normalized.includes('no blobs were modified') || normalized.includes('already available and certified')) {
      console.log('🟨 Duplicate: Blob already stored and certified');
      original = 0;
      process.exit(1); // 🔁 Short-circuit rest of the script
    } else {
      console.log('✅ New blob stored successfully');
      original = 1;
      console.log(result);
    }
  } catch (error) {
    console.error('❌ Error storing in Walrus:', error.message);
    original = 2;
  } finally {
    fs.unlinkSync('/tmp/hash_data.txt');
  }
};
export { original };
main().catch(console.error);
