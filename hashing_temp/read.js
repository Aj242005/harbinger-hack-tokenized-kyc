import { execSync } from 'child_process';

// Replace with blob ID from store.js output
const blobId = 'Ew70x5Ul3_Jz4pZ0ZmMDS2vpQDoeZSV98_g678pbeTc';

const main = async () => {
  try {
    // Read from Walrus using CLI
    const result = execSync(`walrus read ${blobId}`, { encoding: 'utf8' });
    console.log('📦 Read from Walrus:', result.trim());
  } catch (error) {
    console.error('❌ Error reading from Walrus:', error.message);
  }
};

main().catch(console.error);
