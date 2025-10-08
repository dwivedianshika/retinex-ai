const https = require('https');
const fs = require('fs');
const path = require('path');

// Generate self-signed certificate for HTTPS
const generateSSLCertificate = () => {
  const { execSync } = require('child_process');
  
  try {
    // Check if OpenSSL is available
    execSync('openssl version', { stdio: 'ignore' });
    
    // Generate private key
    execSync('openssl genrsa -out server.key 2048', { cwd: __dirname });
    
    // Generate certificate
    execSync(`openssl req -new -x509 -key server.key -out server.cert -days 365 -subj "/C=IN/ST=UP/L=Greater Noida/O=Galgotias University/OU=CSE/CN=retinex.galgotias.local"`, { cwd: __dirname });
    
    console.log('✅ SSL Certificate generated successfully');
    return true;
  } catch (error) {
    console.log('⚠️ OpenSSL not available, using HTTP only');
    return false;
  }
};

// SSL Configuration for HTTPS
const getSSLOptions = () => {
  const keyPath = path.join(__dirname, 'server.key');
  const certPath = path.join(__dirname, 'server.cert');
  
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    return {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    };
  }
  
  return null;
};

module.exports = {
  generateSSLCertificate,
  getSSLOptions
};