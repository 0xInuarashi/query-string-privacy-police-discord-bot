// Simple test to verify the web server configuration works
require('dotenv').config();

console.log('Testing web server configuration...');
console.log('WEB_SERVER environment variable:', process.env.WEB_SERVER);
console.log('WEB_PORT environment variable:', process.env.WEB_PORT);

const WEB_SERVER = process.env.WEB_SERVER === 'true';
console.log('Web server enabled:', WEB_SERVER);

if (WEB_SERVER) {
    const WEB_PORT = process.env.WEB_PORT || 3000;
    console.log(`✅ Web server would start on port ${WEB_PORT}`);
} else {
    console.log('🌐 Web server disabled (WEB_SERVER=false)');
}