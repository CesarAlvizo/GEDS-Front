# GEDS — Sistema de Gestión y Control de Inventario

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)

Aplicación web para la administración de inventario de un almacén. **GEDS** centraliza en una sola interfaz la consulta de existencias, el registro de entradas y salidas, y la gestión de productos, clientes, proveedores y reportes.

---

## Funcionalidades principales

- **Autenticación y control de acceso:** inicio de sesión con protección de rutas internas mediante cookies `HttpOnly` en modo local.
- **Dashboard:** panel de resumen con indicadores clave del estado del inventario.
- **Gestión de productos:** consulta, búsqueda, filtrado, alta y edición de artículos.
- **Movimientos:** registro de entradas y salidas con selector de fecha personalizado e historial reciente.
- **Catálogos auxiliares:** administración de categorías, unidades, clientes y proveedores.
- **Reportes y exportación:** filtros por rango de fechas, categoría, producto y tipo de movimiento, con exportación a **CSV**.
- **Experiencia de usuario:** diseño responsivo, tema claro/oscuro y navegación multipágina.

---

## Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap 5.3.3, JavaScript vanilla (ES Modules) |
| **Backend local** | Node.js 22+ (servidor estático y API de desarrollo) |
| **Base de datos** | SQLite nativo (`node:sqlite`) en entorno local |
| **Modo demo (GitHub Pages)** | Almacenamiento aislado en el navegador (`localStorage`) con datos ficticios |

---

## Requisitos y ejecución local

### Requisitos
- **Node.js 22 o posterior** (necesario para el módulo nativo `node:sqlite`).

### Arranque rápido

```bash
npm start
```

La aplicación quedará disponible en `http://localhost:3000`. Inicia sesión desde esa dirección para que el navegador consuma la API del mismo servidor. SQLite crea o migra `server/geds.sqlite` en la primera petición autenticada (sin cargar el módulo de datos de demostración).

> **Nota de red:** el servidor escucha en `localhost` por defecto para limitar el acceso a tu equipo. Define la variable `HOST` únicamente si necesitas exponerlo de forma deliberada en una interfaz de red.

### Inicialización local y variables de entorno

La base local se provisiona con un usuario y un catálogo de farmacia almacenado fuera del código público, en `server/private/`. Tanto esa carpeta como `server/geds.sqlite` y `.env` están excluidos de Git y bloqueados por el servidor estático.

Antes de inicializar una base nueva, configura en tu entorno (puedes basarte en `.env.example`):
- `FARMA_USERNAME`
- `FARMA_NAME`
- `FARMA_INITIAL_PASSWORD`

La contraseña se almacena en SQLite usando `scrypt` y nunca se devuelve por la API. Una vez inicializada la base, elimina la variable de contraseña del entorno.

---

## Modo portafolio (GitHub Pages) y base de demostración

### GitHub Pages (`*.github.io`)
GitHub Pages solo publica frontend estático y no puede ejecutar Node.js ni acceder a SQLite. Al detectarse el dominio `*.github.io`, la aplicación activa automáticamente un **modo de portafolio**: permite explorar y modificar datos ficticios guardados únicamente en el navegador, sin credenciales ni registros reales.

### Base SQLite de demostración
El repositorio incluye [`demo/geds-demo.sqlite`](demo/geds-demo.sqlite), una base descargable con esquema compatible y registros ficticios para inspeccionar tablas, relaciones, productos y movimientos (sin datos de FARMACIA TEC ni clientes reales).

- **Usuario de prueba:** `demo_admin`
- **Contraseña de prueba:** `DemoGeds2026!` *(uso exclusivo para esta base de demostración)*

Puedes abrirla con [DB Browser for SQLite](https://sqlitebrowser.org/) o regenerarla desde los datos de ejemplo versionados ejecutando:

```bash
node scripts/create-demo-database.js
```

---

## Estructura del proyecto

```text
├── assets/             Recursos estáticos (logotipo e íconos)
├── css/                Estilos globales, componentes y vistas
├── demo/               Base de datos SQLite de demostración
├── js/
│   ├── components/     Componentes reutilizables (p. ej. selector de fecha)
│   ├── data/           Adaptador de sesión local y datos iniciales
│   ├── pages/          Lógica específica de cada pantalla
│   ├── services/       Servicios de autenticación e inventario
│   └── utils/          Formateo, validación, exportación y utilidades DOM
├── scripts/            Scripts de apoyo (generación de base demo)
├── server/             Servidor local y API de desarrollo
├── index.html          Entrada y redirección al inicio de sesión
├── login.html          Inicio de sesión
├── dashboard.html      Resumen del inventario
├── productos.html      Catálogo de productos
├── producto-form.html  Alta y edición de productos
├── movimientos.html    Registro e historial de movimientos
├── reportes.html       Reportes de inventario
└── catalogos.html      Catálogos auxiliares
```

---

## Documentación adicional

- **Configuración de API:** definida en `js/config.js` usando `/api` en el mismo origen, con sesiones mediante cookie `HttpOnly` (sin tokens Bearer en `localStorage`). Consulta la especificación completa en [API_SPECIFICATION.md](API_SPECIFICATION.md).
- **Seguridad:** revisa los controles y límites actuales en [SECURITY.md](SECURITY.md).

---

## Créditos

Desarrollado para el **Instituto Tecnológico de Aguascalientes**.
