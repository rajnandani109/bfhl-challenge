const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');

const app = express();

// Configure CORS to allow access from any origin
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Helper function to check if a number is prime
function isPrime(num) {
  const n = Number(num);
  if (isNaN(n) || !Number.isInteger(n) || n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

// GET method endpoint
app.get(['/', '/bfhl', '/.netlify/functions/bfhl'], (req, res) => {
  res.status(200).json({
    operation_code: 1
  });
});

// POST method endpoint
app.post(['/', '/bfhl', '/.netlify/functions/bfhl'], (req, res) => {
  try {
    const { data, file_b64 } = req.body;

    // Validate that 'data' exists and is an array
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        message: "Invalid input. 'data' must be an array of strings."
      });
    }

    const numbers = [];
    const alphabets = [];
    let hasPrime = false;

    // Categorize elements
    data.forEach(item => {
      const itemStr = String(item).trim();
      
      // Rule 1: Numbers = items that are numeric strings
      // We match integer strings (both positive and negative)
      if (/^-?\d+$/.test(itemStr)) {
        numbers.push(itemStr);
        if (isPrime(itemStr)) {
          hasPrime = true;
        }
      } 
      // Rule 2: Alphabets = items that are single letter strings
      else if (/^[a-zA-Z]$/.test(itemStr)) {
        alphabets.push(itemStr);
      }
    });

    // Rule 3: highest_lowercase_alphabet = highest lowercase letter in a-z order
    const lowercaseAlphabets = alphabets.filter(char => /^[a-z]$/.test(char));
    const highestLowercaseAlphabet = lowercaseAlphabets.length > 0 
      ? [lowercaseAlphabets.sort().pop()] 
      : [];

    // Rule 4: File validation
    let fileValid = false;
    let fileMimeType = null;
    let fileSizeKb = null;

    if (file_b64 && typeof file_b64 === 'string' && file_b64.trim() !== '') {
      try {
        let base64Content = file_b64;
        let mimeType = null;

        // Check if file is a data URI scheme, e.g., "data:image/png;base64,iVBORw0KG..."
        if (file_b64.startsWith('data:')) {
          const match = file_b64.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            base64Content = match[2];
          }
        }

        // Decode base64 to check validity and calculate size
        const buffer = Buffer.from(base64Content, 'base64');
        
        // Re-encoding to check if it matches to ensure validity
        // Note: some valid base64 might have slight whitespace variations, but standard Buffer.from handles it.
        // If the resulting buffer length > 0, we consider it a valid file.
        if (buffer.length > 0) {
          fileValid = true;
          fileMimeType = mimeType || 'application/octet-stream';
          fileSizeKb = (buffer.length / 1024).toFixed(2);
        }
      } catch (err) {
        fileValid = false;
      }
    }

    // Build the final response
    const response = {
      is_success: true,
      user_id: "rajnandani_patidar_27042005",
      email: "rajnandanipatidar230896@acropolis.in",
      roll_number: "0827IT231109",
      numbers,
      alphabets,
      highest_lowercase_alphabet: highestLowercaseAlphabet,
      is_prime_found: hasPrime,
      file_valid: fileValid,
      file_mime_type: fileMimeType,
      file_size_kb: fileSizeKb
    };

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({
      is_success: false,
      message: "Internal Server Error: " + error.message
    });
  }
});

// Export wrapped app as serverless handler
module.exports.handler = serverless(app);
