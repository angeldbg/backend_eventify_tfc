# Eventify Backend

API REST del proyecto Eventify. Esta parte se encarga de la autenticacion, el catalogo de artistas, la gestion de eventos y la compra de tickets.

Es un backend pensado para un TFG de DAW: la idea principal ha sido separar bien rutas, controladores, modelos y middlewares para que el proyecto sea facil de explicar y mantener.

## Tecnologias usadas

- Node.js y Express para levantar la API.
- MongoDB y Mongoose para guardar los datos.
- JWT para mantener la sesion del usuario.
- bcryptjs para guardar las contrasenas con hash.
- Postman para probar los endpoints durante el desarrollo.

## Estructura del proyecto

```text
backend_eventify/
|-- src/
|   |-- controllers/
|   |-- db/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- scripts/
|   `-- utils/
|-- .env.example
|-- eventify.postman_collection.json
|-- package.json
`-- README.md
```

Dentro de `src` se organizan las capas principales:

- `routes`: define las rutas de cada modulo.
- `controllers`: contiene la logica de cada endpoint.
- `models`: define los esquemas de MongoDB.
- `middleware`: agrupa autenticacion, errores y trazabilidad de peticiones.
- `utils`: funciones de apoyo para validaciones, paginacion y errores.

## Instalacion

```bash
cd backend_eventify
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raiz del backend usando `.env.example` como guia.

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/eventify
JWT_SECRET=replace_with_a_long_secret_key
ADMIN_EMAIL=admin@eventify.com
```

Notas:

- `.env` no se sube al repositorio.
- `.env.example` se queda para que se vea la configuracion necesaria.

## Arranque

Modo desarrollo:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

## Funcionalidades principales

- Registro y login de usuarios.
- Perfil de usuario y cambio de contrasena.
- Guardado de eventos favoritos.
- Consulta de artistas y eventos con filtros.
- Compra y cancelacion de tickets.
- Cupon `WELCOME10` para la primera compra.
- Historial basico de cambios en eventos.
- Paginacion en endpoints de eventos y artistas.
- Panel admin para artistas, eventos, albumes, canciones, tickets e indicadores.

## Rutas principales

| Modulo | Ruta base | Descripcion |
| --- | --- | --- |
| Auth | `/api/auth` | Registro, login, perfil, contrasena y favoritos |
| Artists | `/api/artists` | Listado, detalle y CRUD admin de artistas, albumes y canciones |
| Events | `/api/events` | Listado, detalle, filtros y CRUD admin de eventos |
| Tickets | `/api/tickets` | Presupuesto, compra, cancelacion e historial de tickets |
| Admin | `/api/admin` | Dashboard de indicadores para administradores |

## Pruebas con Postman

Se incluye una coleccion de Postman:

- `eventify.postman_collection.json`

Flujo que suelo seguir para probar:

1. Ejecutar `Auth - Register user`.
2. Ejecutar `Auth - Login user` y guardar `token`.
3. Registrar o iniciar sesion como admin y guardar `adminToken`.
4. Probar endpoints de usuario y admin.

Variables de coleccion recomendadas:

- `baseUrl`: `http://localhost:3000/api`
- `token`: token de usuario
- `adminToken`: token admin
- `artistId`, `eventId`, `albumId`, `songId`, `ticketId`

## Scripts utiles del proyecto

```bash
npm run check:validations
npm run check:endpoints
npm run seed:rawayana
npm run seed:rawayana-songs
npm run seed:catalog
```

## Respuesta de error estandar

La API intenta devolver siempre los errores con el mismo formato para que sea mas facil depurar:

```json
{
  "success": false,
  "message": "Mensaje en espanol",
  "errorCode": "ERROR_CODE",
  "requestId": "uuid"
}
```

## Observaciones

- No se ha anadido un sistema de tests avanzado porque el alcance del TFG se ha centrado en el flujo funcional.
- La coleccion de Postman sirve como apoyo para validar los casos principales.
