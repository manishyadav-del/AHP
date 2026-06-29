import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_API_KEY || 'gbl_api_key_main_2024_v2';
const backendUrl = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_URL || 'http://127.0.0.1:3000';

async function test() {
  console.log('Testing connection to backend:', backendUrl);
  try {
    const res = await fetch(`${backendUrl}/api/navigation/public?location=header&apiKey=${apiKey}`);
    console.log('Response Status:', res.status);
    const data = await res.json();
    console.log('Response Data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Failed to fetch:', error);
  }
}

test();
