const http = require('http');
const fs = require('fs');

http.get('http://localhost:5000/api/health', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    fs.writeFileSync('health_check.txt', `Status: ${res.statusCode}\nBody: ${data}`);
  });
}).on('error', (err) => {
  fs.writeFileSync('health_check.txt', `Error: ${err.message}`);
});
