export interface KycInputData {
  name: string;
  dob: string;
  address: string;
  country: string;
}
export interface Step1Data {
  fullName: string;
  dob: string;
  country: string;
  email: string;
  walletAddress: string;
}

let step1Data: Step1Data | null = null;

export function storeStep1Data(data: Step1Data) {
  step1Data = data;
  console.log("✅ Step 1 data stored:", step1Data);
}

export function getStep1Data(): Step1Data | null {
  return step1Data;
}


function normalize(str: string): string {
  return str.toLowerCase().replace(/\s+/g, '').replace(/[^\w]/g, '');
}

export function compareKycData(
  userInput: KycInputData,
  ocrExtracted: KycInputData
): {
  nameMatch: boolean;
  dobMatch: boolean;
  addressMatch: boolean;
  countryMatch: boolean;
} {
  return {
    nameMatch: normalize(userInput.name) === normalize(ocrExtracted.name),
    dobMatch: normalize(userInput.dob) === normalize(ocrExtracted.dob),
    addressMatch: normalize(userInput.address) === normalize(ocrExtracted.address),
    countryMatch: normalize(userInput.country) === normalize(ocrExtracted.country),
  };
}