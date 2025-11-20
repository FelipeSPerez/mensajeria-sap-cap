// Script simple para obtener token de desarrollo
// Uso: node scripts/get-token.js

const https = require('http');
const fs = require('fs');
const path = require('path');

// Leer .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const username = envContent.match(/DEV_USERNAME=(.+)/)?.[1];
const password = envContent.match(/DEV_PASSWORD=(.+)/)?.[1];

if (!username || !password) {
  console.error('❌ No se encontraron DEV_USERNAME o DEV_PASSWORD en .env.local');
  process.exit(1);
}

const postData = JSON.stringify({
  username: username.trim(),
  password: password.trim()
});

const options = {
  hostname: 'localhost',
  port: 3020,
  path: '/api/v1/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🔐 Obteniendo token para:', username);

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200 || res.statusCode === 201) {
      const response = JSON.parse(data);
      const token = response.token;

      // Actualizar .env.local
      const newEnvContent = envContent.replace(
        /# VITE_DEV_TOKEN=.*/,
        `VITE_DEV_TOKEN=${token}`
      );

      fs.writeFileSync(envPath, newEnvContent);
      console.log('✅ Token guardado en .env.local');
      console.log('🔄 Reinicia el servidor de Vite para usar el nuevo token');
    } else {
      console.error('❌ Error:', res.statusCode, data);
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Error de conexión:', e.message);
  console.log('💡 ¿Está corriendo el backend en http://localhost:3020?');
});

req.write(postData);
req.end();
