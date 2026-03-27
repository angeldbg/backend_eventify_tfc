# Backend Eventify

## Descripción del proyecto

Este repositorio tiene el backend de **Eventify**, una aplicación web para gestionar y comprar entradas de eventos musicales. Lo he desarrollado como **TFG del Grado Superior de Desarrollo de Aplicaciones Web (DAW)**.

La idea es ofrecer una API REST que permita:

- Registrar e iniciar sesión de usuarios
- Consultar artistas y eventos
- Comprar entradas
- Consultar las entradas compradas
- Cancelar tickets

El proyecto también incluye autenticación con JWT, conexión con MongoDB y documentación de la API con Swagger.

## Para qué sirve este backend

El backend centraliza toda la lógica de negocio y el acceso a datos. De esta forma el frontend puede consumir la API y mostrar la información al usuario sin tener que tocar la base de datos directamente.

He separado el proyecto por carpetas para que sea más fácil de mantener y de entender. También es la estructura que más se suele ver en proyectos Node.js con Express, así que me pareció la más adecuada.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- dotenv
- Morgan
- Swagger UI

## Estructura de carpetas

```text
backend_eventify/
|-- node_modules/
|-- src/
|   |-- controllers/
|   |   |-- artist.controller.js
|   |   |-- auth.controller.js
|   |   |-- event.controller.js
|   |   `-- ticket.controller.js
|   |-- db/
|   |   `-- db.js
|   |-- middleware/
|   |   `-- auth.middleware.js
|   |-- models/
|   |   |-- Album.js
|   |   |-- Artist.js
|   |   |-- Event.js
|   |   |-- Song.js
|   |   |-- Ticket.js
|   |   `-- User.js
|   |-- routes/
|   |   |-- artist.routes.js
|   |   |-- auth.routes.js
|   |   |-- event.routes.js
|   |   `-- ticket.routes.js
|   |-- concierto.jpg
|   |-- index.html
|   |-- script.js
|   |-- server.js
|   `-- style.css
|-- .env
|-- .gitignore
|-- eventify.postman_collection.json
|-- package-lock.json
|-- package.json
`-- README.md
```

## Qué hace cada carpeta

### `src/controllers`

Aquí está la lógica de cada funcionalidad. Los controladores reciben la petición, trabajan con los modelos y devuelven la respuesta. Los separé del enrutado para no tener todo mezclado en un solo archivo.

### `src/routes`

Define las rutas de la API agrupadas por funcionalidad: autenticación, artistas, eventos y tickets. Gracias a esto el archivo `server.js` queda mucho más limpio.

### `src/models`

Contiene los modelos de Mongoose que representan las colecciones de MongoDB. Aquí se define la estructura de los datos: usuarios, artistas, eventos, tickets...

### `src/middleware`

Guarda middlewares reutilizables. En este caso el de autenticación con JWT, para no repetir esa lógica en cada ruta que la necesite.

### `src/db`

Solo tiene la configuración de la conexión a la base de datos, aislada del resto de la aplicación.

### `src/server.js`

El punto de entrada del backend. Desde aquí se configura Express, se cargan los middlewares, se conecta la base de datos, se registran las rutas y se arranca el servidor.

### Archivos `index.html`, `script.js`, `style.css` y demás

Son archivos que usé como apoyo o para hacer pruebas durante el desarrollo. No son parte de la API en sí, pero los dejé porque me fueron útiles en distintas fases del proyecto.

## Variables de entorno

Hay que crear un archivo `.env` en la raíz del backend con algo así:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/eventify
JWT_SECRET=clave_super_secreta
```

- `PORT`: puerto en el que corre el servidor
- `MONGODB_URI`: cadena de conexión a MongoDB
- `JWT_SECRET`: clave para firmar y verificar los tokens JWT

## Instalación

```bash
git clone https://github.com/angeldbg/backend_eventify.git
cd backend_eventify
npm install
```

Después hay que crear el `.env` con las variables de arriba.

## Cómo arrancarlo

En modo desarrollo:

```bash
npm run dev
```

En modo normal:

```bash
npm start
```

Si todo va bien, en la consola debería aparecer algo así:

```bash
MongoDB conectado en localhost
Servidor corriendo en puerto 3000
Swagger UI disponible en http://localhost:3000/api-docs
```

## Endpoints principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `GET /api/artists`
- `POST /api/artists`
- `GET /api/events`
- `POST /api/events`
- `GET /api/events/:id`
- `GET /api/events/artist/:artistId`
- `POST /api/tickets/buy`
- `GET /api/tickets/my-tickets`
- `PATCH /api/tickets/cancel/:id`

## Documentación con Swagger

Una vez arrancado el servidor, la documentación de la API está disponible en:

```text
http://localhost:3000/api-docs
```

Me ha resultado muy útil para probar endpoints sin depender siempre de Postman.

## Por qué tomé estas decisiones

- **Express** porque es sencillo y más que suficiente para una API REST de este tamaño.
- **MongoDB** porque me permitía trabajar de forma flexible con los datos sin tener que definir un esquema rígido desde el principio.
- **JWT** porque es una forma bastante estándar de gestionar la autenticación en APIs REST.
- La separación en rutas, controladores, modelos y middleware la hice para que el código fuera más fácil de leer y de tocar sin romper otras partes.

## Cosas que mejoraría

- Añadir validaciones más completas en las entradas de datos
- Mejorar el manejo de errores
- Escribir tests automáticos
- Sacar los archivos de prueba del backend para que no se mezclen con la API
- Desplegar la API en un servidor real

## Conclusión

Con este proyecto he intentado construir una base funcional para Eventify aplicando cosas que he ido aprendiendo a lo largo del ciclo: desarrollo de APIs, autenticación, conexión con bases de datos y organización del código. No es perfecto, pero creo que refleja bien lo que he aprendido y el objetivo de crear algo real y funcional como trabajo final.