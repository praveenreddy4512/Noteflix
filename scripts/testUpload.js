const axios = require('axios');
const fs = require('fs');
const path = require('path');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5002';

async function main() {
  try {
    console.log('Server URL:', SERVER_URL);

    // 1) Register test user
    const testUser = {
      name: 'Test User',
      email: `testuser+${Date.now()}@example.com`,
      password: 'password123',
      department: 'CSE',
      semester: '5'
    };

    let res = await axios.post(`${SERVER_URL}/api/auth/register`, testUser, { timeout: 10000 });
    console.log('Register response status:', res.status);
    const token = res.data.token;
    console.log('Received token length:', token ? token.length : 0);

    // 2) Prepare a small dummy PDF file in /tmp
    const dummyPdfPath = path.join(__dirname, 'dummy.pdf');
    if (!fs.existsSync(dummyPdfPath)) {
      const pdfData = Buffer.from('%PDF-1.4\n%Dummy PDF created by testUpload.js\n', 'utf8');
      fs.writeFileSync(dummyPdfPath, pdfData);
      console.log('Created dummy PDF at', dummyPdfPath);
    }

    // 3) Upload note
    const FormData = require('form-data');
    const form = new FormData();
    form.append('title', 'Test Upload Note');
    form.append('subject', 'Test Subject');
    form.append('branch', 'CSE');
    form.append('semester', '5');
    form.append('topic', 'Testing');
  form.append('description', 'This is a dummy note uploaded by testUpload script');
    form.append('file', fs.createReadStream(dummyPdfPath));

    res = await axios.post(`${SERVER_URL}/api/notes`, form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`
      },
      maxBodyLength: Infinity,
      timeout: 20000
    });

    console.log('Upload response status:', res.status);
    console.log('Upload response data:', res.data);

  } catch (err) {
    console.error('--- Test upload encountered an error ---');
    try {
      console.error('Error name:', err.name);
      console.error('Error message:', err.message);
      console.error('Error code:', err.code);
      console.error('Error stack:', err.stack);
      if (err.config) console.error('Request config url:', err.config.url);
      if (err.response) {
        console.error('Response status:', err.response.status);
        console.error('Response headers:', err.response.headers);
        console.error('Response data:', err.response.data);
      }
    } catch (logErr) {
      console.error('Failed to pretty-print error:', logErr);
    }
    process.exitCode = 2;
  }
}

main();
