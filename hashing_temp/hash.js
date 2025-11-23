import crypto from 'crypto';

// Three variables
const name = "hello";
const dob = "world";
const tbc = "test";

// Create hash and save in variable
const hash = crypto.createHash('sha256').update(name + dob + tbc).digest('hex');

console.log('Generated hash:', hash);

// Export the variables and hash (ES module syntax)
export { hash };