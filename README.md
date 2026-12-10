# Sonido Vivo — Frontend (React)

Tienda online de instrumentos musicales **Sonido Vivo**: catálogo, carrito, compra con despacho o retiro, seguimiento de pedidos, Mi Cuenta del cliente y panel de administración por rol con reportes. Consume la API REST del backend con **Axios** e inicia sesión con **JWT**.

| | |
|---|---|
| **Asignatura** | DSY1104 – Desarrollo Fullstack II (2026) · Sección 005D |
| **Equipo 7** | Sebastián Alejandro Fica Droguett (seb.fica@duocuc.cl) · Alonso Ignacio Valenzuela Gonzales (alo.valenzuela@duocuc.cl) |
| **Repositorio backend** | https://github.com/SAFD666/Backend_SonidoVivo |
| **Tienda desplegada** | http://44.219.219.225:5173 |
| **Swagger (API)** | http://44.219.219.225:8080/swagger-ui.html |

> **Sobre las direcciones públicas:** el servidor es una EC2 de AWS Academy. La IP pública cambia cada vez que se reinicia el laboratorio. Si no responde, hay que pedir al equipo la IP del día. Última IP: **44.219.219.225** (08/12/2026).

## Entrega Examen Final Transversal (EFT)

| Material | Enlace |
|---|---|

| **Video de presentación EFT** | https://drive.google.com/file/d/1JsQIEGlrOB-Y83qY1Bhjo0_pJtrWhjpZ/view?usp=sharing |
| ERS final (revisión 04) | https://docs.google.com/document/d/1-2WWyoZA7Ct2io0oHtmdaivZCM3HtKAz/edit?usp=sharing&ouid=107919457226449011612&rtpof=true&sd=true |
| Manual de usuario | https://docs.google.com/document/d/1ElS6U0btKZTr9A9AydhF4fAhfa_mpeeM/edit?usp=sharing&ouid=107919457226449011612&rtpof=true&sd=true |
| Documento de cobertura del testing | https://docs.google.com/document/d/1bE8b1MFOd737_sEXObpZuYxQZkNlFSEo/edit?usp=sharing&ouid=107919457226449011612&rtpof=true&sd=true |
| Integración con la API | https://docs.google.com/document/d/1xDdGhT8d9ocFHYB0NdGwoCZkALNRZ7jk/edit?usp=sharing&ouid=107919457226449011612&rtpof=true&sd=true |

> La carpeta de Drive y todos sus archivos están compartidos como **"Cualquier persona con el enlace"** (lector).

---

## Tecnologías
React 19 + Vite · React Router · Bootstrap 5 / React Bootstrap · **Axios** · Vitest + Testing Library · OpenStreetMap (mapa de la tienda).

## Arquitectura del despliegue
```
Navegador ──▶ EC2 :5173 (Vite preview) ──/api──▶ EC2 :8080 (Spring Boot) ──▶ Amazon RDS PostgreSQL (privada)
```
El frontend y el backend corren en la misma EC2. El **proxy de Vite** reenvía `/api` al backend, así el código no tiene la IP escrita y no hay solicitudes entre orígenes (CORS).

## Estructura
```
src/
├── components/      Atomic Design: atoms, molecules, organisms, templates (+ RutaProtegida)
├── pages/           Una página por ruta (públicas, cliente y panel admin) + AccesoDenegado
├── context/         TiendaContext: estado global (catálogo, sesión, carrito, pedidos, usuarios)
├── services/        Axios: api.js (instancia, token, errores) y un service por recurso
├── dto/             Arman el cuerpo exacto que exige la API (producto.dto, pedido.dto)
├── utils/           Funciones puras (precios, fechas)
├── test/            API simulada para las pruebas (apiFalsa.js) y render con proveedores
└── data/            Datos de las vistas informativas (blog, puntos de retiro del mapa)
```

## Modelo de datos (ER)
El backend guarda todo en PostgreSQL. Detalle completo en el [README del backend](https://github.com/SAFD666/Backend_SonidoVivo#3-diseño-de-datos).

![Diagrama Entidad-Relación](https://raw.githubusercontent.com/SAFD666/Backend_SonidoVivo/main/docs/der.png)

## Integración con la API
- **Axios solo vive en `src/services`.** Los componentes reciben datos y funciones por `props.algo`.
- `api.js` usa la dirección base **`/api/v1`**, agrega el token a cada petición (interceptor) y cierra la sesión si el backend responde **401**.
- Cada pantalla muestra **carga** ("Cargando catálogo…", "Ingresando…", "Procesando pago…"), **éxito** y **error** (mensaje del servidor en la página).

| Pantalla | Endpoints |
|---|---|
| Inicio, Catálogo, Categorías, Ofertas, Detalle | `GET /productos`, `GET /categorias`, `GET /marcas` |
| Login / Registro | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Checkout | `GET /pedidos/opciones`, `GET /regiones`, `POST /pedidos` |
| Mis pedidos (seguimiento) y Comprobante del cliente | `GET /pedidos` |
| Mi Cuenta (cliente) y Mi perfil (panel) | `PUT /usuarios/{id}`, `GET /auth/me` |
| Panel → Productos, Categorías | `POST/PUT/DELETE /productos`, `POST/PUT /categorias` |
| Panel → Stock crítico | `GET /reportes/stock-critico?umbral=3` |
| Panel → Reportes | `GET /reportes/ventas?desde=&hasta=` |
| Panel → Pedidos | `GET /pedidos`, `PATCH /pedidos/{codigo}/estado` |
| Panel → Usuarios | `GET/POST /usuarios`, `PUT /usuarios/{id}` |

## Sesión con JWT (diagrama de secuencia)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant R as React (Axios)
    participant A as API Spring Boot
    participant D as PostgreSQL
    U->>R: correo y contraseña
    R->>A: POST /api/v1/auth/login
    A->>D: busca usuario por correo
    A->>A: BCrypt compara la contraseña
    alt correcta y cuenta activa
        A-->>R: 200 {accessToken, usuario}
        R->>R: guarda el token en sessionStorage (sv_token)
    else correcta pero cuenta desactivada
        A-->>R: 403 "Tu cuenta está desactivada…" (contactar al administrador)
    else incorrecta
        A-->>R: 401 "Correo o contraseña incorrectos"
    end
    U->>R: recarga la página (F5)
    R->>A: GET /api/v1/auth/me  Authorization: Bearer token
    A-->>R: 200 usuario (sesión recuperada)
    U->>R: abre una pantalla protegida
    R->>A: GET /api/v1/pedidos  Authorization: Bearer token
    alt token válido y rol permitido
        A-->>R: 200 datos
    else token vencido
        A-->>R: 401 → React cierra la sesión y va al login
    else rol sin permiso
        A-->>R: 403 → React muestra el mensaje de error
    end
```

## Sesión y permisos
- **Token JWT en `sessionStorage`** (`sv_token`): la sesión **sobrevive a la recarga** (se recupera con `GET /auth/me`) y se borra al **cerrar sesión**, al **cerrar la pestaña** o cuando el backend responde **401** (token vencido, 60 min).
  - *Por qué sessionStorage:* a diferencia de `localStorage`, no queda guardado al cerrar el navegador; el riesgo de lectura por XSS se mitiga con la vigencia corta y el escape de React. Una cookie HttpOnly sería más segura, pero exige manejar CSRF.
- **Rutas:** públicas (catálogo, ofertas, detalle, carrito, login, informativas con mapa) · solo **Cliente** (checkout, mis pedidos, comprobante `/mis-pedidos/:id`, Mi Cuenta `/perfil`) · **Administrador y Vendedor** (`/admin/...`) · solo **Administrador** (`/admin/usuarios`).
- El cliente ve **un solo botón "Mi Cuenta (Nombre)"** en la barra; desde ahí entra a sus pedidos o cierra sesión.
- Sin sesión → login. Rol sin permiso → página **Acceso denegado**. Los menús se muestran según el rol. **El backend vuelve a comprobar cada permiso** (401/403): ocultar un botón no es seguridad.

## Cómo ejecutar
Requisitos: **Node.js 24** y el backend encendido en el mismo servidor (puerto 8080).
```bash
npm install
npm run dev                         # desarrollo: http://localhost:5173 (o http://IP:5173 en la EC2)
npm run build && npm run preview    # versión compilada (la que está desplegada)
npm run test:run                    # pruebas unitarias (Vitest)
npm run test:cov                    # pruebas + reporte de cobertura
```

**Cuentas de prueba:** `admin@sonidovivo.cl`, `vendedor@sonidovivo.cl`, `cliente@correo.cl` (contraseña definida en `DEMO_PASSWORD` del backend).

## Pruebas y cobertura
- **214 pruebas en 62 archivos, todas aprobadas** (Vitest + React Testing Library).
- **Cobertura:** 89,87 % de líneas · 89,16 % de sentencias · 85,09 % de ramas · 83,07 % de funciones.
- Las páginas se prueban con una **API falsa en memoria** (`src/test/apiFalsa.js`) con las mismas reglas del backend; los services reales se prueban aparte espiando Axios (`src/services/servicios.test.js`).
- Detalle de suites, capturas y análisis en el **Documento de cobertura del testing** (enlace en la tabla de la entrega).

## Estado
| Funcionalidad | Estado |
|---|---|
| Catálogo desde la API (carga, error y reintento) | ✅ |
| Login, registro y sesión persistente con JWT | ✅ |
| Aviso de cuenta desactivada (403) en el login | ✅ |
| Rutas y menús por rol, página Acceso denegado | ✅ |
| Checkout con Región → Comuna y regla de stock (409) | ✅ |
| Mis pedidos con seguimiento (código e historial de estados) y comprobante del cliente | ✅ |
| Mi Cuenta del cliente (perfil editable, pedidos y cierre de sesión) | ✅ |
| Cambio de estado de pedidos en el panel | ✅ |
| CRUD de usuarios, productos y categorías contra la API | ✅ |
| Stock crítico y reportes de ventas calculados en el backend | ✅ |
| Mapa interactivo de la tienda y puntos de retiro (Contacto y Nosotros) | ✅ |
| Pruebas Vitest: 214 aprobadas, 89,87 % de cobertura | ✅ |
| Despliegue en EC2 (frontend :5173 + backend :8080) | ✅ |
