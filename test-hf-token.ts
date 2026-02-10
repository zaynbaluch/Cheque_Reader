
import { HfInference } from '@huggingface/inference';
import * as dotenv from 'dotenv';

dotenv.config();

async function testToken() {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  console.log(`Testing token: ${apiKey?.slice(0, 5)}...${apiKey?.slice(-4)}`);
  
  const hf = new HfInference(apiKey);
  
  try {
    // Try a very small, common model
    const result = await hf.textClassification({
      model: 'distilbert-base-uncased-finetuned-sst-2-english',
      inputs: 'This is a test to verify the API key.',
    });
    console.log('Token is VALID!');
    console.log('Test Result:', result);
  } catch (error) {
    console.error('Token is INVALID or error occurred:');
    console.error(error.message);
  }
}

testToken();
