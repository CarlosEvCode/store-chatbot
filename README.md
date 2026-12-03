# StoreFinal Chatbot

Chatbot web para una tienda de productos electrónicos. Responde consultas sobre el catálogo, precios, disponibilidad, características técnicas y aspectos básicos del proceso de compra. El proyecto utiliza Azure AI Foundry para interpretar las consultas, MySQL para almacenar los datos y Node.js con Express para conectar esos servicios con la interfaz web.

## Funcionalidades

- Busca productos por nombre, marca, modelo, categoría, descripción y precio.
- Muestra información general y especificaciones técnicas de los productos.
- Registra en MySQL cuándo se consultan las especificaciones de un producto.
- Responde consultas básicas sobre compra, pagos, garantía y entregas.
- Limita la atención a los temas de la tienda y aplica una lista de términos restringidos.
- Mantiene el historial de conversación durante la sesión abierta en la página; no lo guarda como historial persistente.

## Tecnologías

- Node.js y Express: servidor web y API.
- Azure AI Foundry: interpretación de mensajes y generación de respuestas mediante herramientas.
- MySQL: catálogo, especificaciones y registro de consultas técnicas.
- HTML, CSS y JavaScript: interfaz del chat.

## Requisitos

- Node.js y npm.
- MySQL en ejecución.
- Un proyecto de Azure AI Foundry con un modelo desplegado y sus datos de conexión.

## Instalación

Desde la carpeta del proyecto, instala las dependencias:

```bash
npm install
```

Prepara el archivo de configuración local:

```bash
cp .env.example .env
```

Edita `.env` y completa las variables:

```env
# Azure AI Foundry
OPENAI_ENDPOINT=https://tu-endpoint/
OPENAI_API_KEY=tu_clave
OPENAI_DEPLOYMENT_NAME=nombre_de_tu_despliegue

# MySQL
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=STOREFINAL
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña

# Servidor web
PORT=3000
```

El endpoint, la clave y el nombre del despliegue se obtienen de la configuración del modelo en Azure AI Foundry. Los datos de MySQL deben corresponder a la instancia que utilizarás. Si MySQL no tiene contraseña para ese usuario, deja `DB_PASSWORD` vacío. No compartas el archivo `.env`; solo `.env.example` se incluye en el repositorio.

## Base de datos

Ejecuta el script `database/storefinal.sql` en MySQL. Este crea la base de datos `STOREFINAL`, sus tablas y datos de ejemplo:

- `productos`: información general, precio, stock y disponibilidad.
- `especificaciones`: características técnicas vinculadas a cada producto.
- `consultados`: fecha y producto cuyas especificaciones se consultaron.

El script incluye registros de ejemplo para probar el chatbot. Si lo ejecutas más de una vez, revisa los datos antes de volver a insertar registros para evitar duplicados.

## Iniciar la aplicación

Inicia el servidor:

```bash
npm start
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. Para iniciar en modo de desarrollo, con reinicio al cambiar archivos:

```bash
npm run dev
```

La ruta `GET /api/health` permite comprobar que el servidor responde y que puede conectarse a la base de datos. La conversación se procesa mediante `POST /api/chat`.

## Estructura del proyecto

```text
.
├── database/
│   └── storefinal.sql              # Base de datos, tablas y datos de ejemplo
├── public/                         # Interfaz del chatbot
│   ├── index.html                  # Estructura de la página
│   ├── styles.css                  # Estilos
│   └── app.js                      # Envío de mensajes y actualización del chat
├── src/
│   ├── db/
│   │   └── connection.js           # Pool y verificación de MySQL
│   ├── routes/
│   │   └── chat.routes.js          # Endpoint de conversación
│   ├── rules/
│   │   ├── blacklist.js            # Términos restringidos
│   │   └── purchase-responses.js   # Respuestas básicas sobre compras
│   ├── services/
│   │   ├── chat.service.js         # Reglas y coordinación de cada mensaje
│   │   └── foundry.service.js      # Cliente de Foundry y herramientas del modelo
│   ├── tools/
│   │   └── product.tools.js        # Búsquedas y consultas SQL del catálogo
│   └── server.js                   # Configuración e inicio de Express
├── .env.example                    # Plantilla de configuración
├── .gitignore
├── package.json
└── README.md
```

## Flujo de una consulta

1. El usuario escribe un mensaje en la interfaz.
2. `public/app.js` lo envía a `POST /api/chat` junto con el historial de la sesión.
3. `chat.routes.js` valida la solicitud y llama a `chat.service.js`.
4. El servicio aplica las reglas locales y, si corresponde, solicita a Azure AI Foundry que atienda la consulta.
5. Foundry puede pedir una herramienta de catálogo. `product.tools.js` ejecuta la consulta parametrizada en MySQL.
6. Foundry redacta la respuesta con los datos obtenidos y el servidor la devuelve a la interfaz.

El modelo no accede directamente a MySQL: las consultas se ejecutan en el backend mediante las herramientas definidas por la aplicación.

## Notas

- La tabla `consultados` registra las consultas de especificaciones técnicas, según lo solicitado en el trabajo.
- La aplicación no registra actualmente métricas de satisfacción, ventas ni abandono del carrito. Para evaluar esos resultados se necesitaría instrumentar eventos adicionales e integrar datos de ventas del sitio.
- Las respuestas sobre compras son orientación básica; el proyecto no procesa pagos ni crea pedidos.
