import axios from 'axios';

export const uploadToPinata = async (file: File) => {
  const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await axios.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        pinata_api_key: process.env.NEXT_PUBLIC_PINATA_API_KEY!,
        pinata_secret_api_key: process.env.NEXT_PUBLIC_PINATA_SECRET_API_KEY!,
      },
    });

    return res.data.IpfsHash;
  } catch (err: any) {
    console.error("Error uploading to Pinata: ", err.response?.data || err.message);
    throw new Error('Upload to Pinata failed');
  }
};
