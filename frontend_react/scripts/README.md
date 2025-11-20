# Script de desarrollo - Token JWT

## Uso

1. **Configurar credenciales** en `.env.local`:
   ```env
   DEV_USERNAME=jdoe
   DEV_PASSWORD=Password123
   ```

2. **Obtener token**:
   ```bash
   node scripts/get-token.js
   ```

3. **Reiniciar Vite** para que cargue el nuevo token:
   ```bash
   npm run dev
   ```

## Cómo funciona

- El script hace login con las credenciales de `.env.local`
- Guarda el token en `VITE_DEV_TOKEN`
- El frontend usa ese token automáticamente en todas las peticiones
- No contamina el código ni el `package.json`

## Notas

- El backend debe estar corriendo en `http://localhost:3020`
- Asegúrate de tener un usuario registrado con esas credenciales
- El token expira en 24 horas (re-ejecuta el script cuando expire)
