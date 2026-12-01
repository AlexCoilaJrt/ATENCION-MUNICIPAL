<div align="center">

<h1>🏛️ Gestión de Atención Municipal</h1>

<p><strong>Plataforma integral de turnos y atención ciudadana para municipalidades</strong></p>

<p>
  <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.4.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular" />
  <img src="https://img.shields.io/badge/PrimeNG-21-06A0F1?style=for-the-badge" alt="PrimeNG" />
  <img src="https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS" />
</p>

</div>

---

Sistema integral para la gestión de turnos y atención ciudadana en una municipalidad. Permite a los ciudadanos solicitar atención desde un tótem, a recepción validar la identidad, a los funcionarios gestionar la cola de turnos desde un dashboard y a la municipalidad visualizar el llamado en pantallas de TV, además de administrar áreas, usuarios, campañas y reportes.

## ✨ Características principales

- 🖥️ **Tótem de autoatención** con consulta de DNI (RENIEC) y registro de extranjeros.
- 📋 **Recepción** para control y asignación de turnos.
- 🎫 **Gestión de turnos** (tickets) con cola por área, llamado, rellamado, finalización, cancelación y retorno a cola.
- 📊 **Dashboard de funcionario** con estadísticas en tiempo real y soporte multi-área.
- 📺 **Pantalla de TV** para visualizar llamados y proyectar campañas informativas.
- 🗂️ **Administración** de áreas jerárquicas, usuarios, roles, empresa (branding) y campañas.
- 📈 **Reportes** de atenciones y auditoría de llamados.

## 🧰 Stack tecnológico

| Capa | Tecnologías |
|------|-------------|
| **Backend** | Java 21 · Spring Boot 3.4.3 · Spring Security + JWT · Spring Data JPA · PostgreSQL · MapStruct · Lombok |
| **Frontend** | Angular 21 · PrimeNG 21 · TailwindCSS 4 · TypeScript 5.9 · Vitest |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    TOTEM["🖥️ Tótem"] --> API
    RECEP["📋 Recepción"] --> API
    API["⚙️ API REST<br/>Spring Boot + JWT"]
    API --> DASH["💻 Dashboard<br/>Funcionario"]
    API --> TV["📺 Pantalla TV"]
    API --> DB[("🗄️ PostgreSQL")]
```

## 🗂️ Estructura del proyecto

```
Gestion-Atencion-Municipal/
├── atencion/            # API REST (Spring Boot)
│   └── src/main/java/com/pe/atencion/
├── atencion-frontend/   # Aplicación web (Angular)
│   └── src/app/
└── uploads/             # Archivos subidos (logos, campañas, etc.)
```

## 📋 Requisitos previos

- ☕ **Java 21** (JDK)
- 📦 **Maven** (o usar el wrapper `mvnw` incluido)
- 🟢 **Node.js 20+** y **npm 10.8+**
- 🐘 **PostgreSQL 14+**

## ⚙️ Configuración

### 🗄️ Base de datos

1. Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE atencion_muni_db;
```

2. Configurar las credenciales. **No** se edita `application.properties` (versionado); los secretos se definen por variables de entorno o en un archivo local no versionado.

### 🔐 Configuración de secretos

El archivo `atencion/src/main/resources/application.properties` solo contiene valores por defecto y placeholders de variables de entorno. Los secretos se resuelven en este orden de prioridad:

1. Variables de entorno del sistema operativo (recomendado en producción).
2. Archivo `atencion/application-local.properties` (recomendado en desarrollo, ignorado por git).

Para desarrollo local, copiar la plantilla y completar los valores:

```bash
cd atencion
cp application-local.properties.example application-local.properties
```

```properties
# application-local.properties  (NO versionar)
spring.datasource.password=TU_PASSWORD
jwt.secret=TU_SECRETO_JWT_DE_AL_MENOS_32_CARACTERES
reniec.api.token=TU_TOKEN_RENIEC
```

### 🌱 Variables de entorno

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `SPRING_DATASOURCE_URL` | URL JDBC de PostgreSQL | `jdbc:postgresql://localhost:5432/atencion_muni_db` |
| `SPRING_DATASOURCE_USERNAME` | Usuario de la base de datos | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | Contraseña de la base de datos | *(vacío — obligatorio)* |
| `JWT_SECRET` | Clave secreta para firmar los tokens JWT (mín. 32 caracteres) | *(vacío — obligatorio)* |
| `JWT_EXPIRATION` | Vigencia del token en milisegundos | `86400000` (24h) |
| `RENIEC_API_TOKEN` | Token de la API de consulta de DNI | *(vacío)* |
| `RENIEC_API_URL` | Endpoint de consulta de DNI | `https://api.factiliza.com/v1/dni/info/{dni}` |
| `APP_BASE_URL` | URL base del backend para enlaces de archivos | `http://localhost:8089` |

La aplicación corre en el puerto **8089** (`server.port`).

## 🚀 Ejecución

### 🟩 Backend

```bash
cd atencion
./mvnw spring-boot:run
```

En Windows:

```powershell
cd atencion
.\mvnw.cmd spring-boot:run
```

La API quedará disponible en `http://localhost:8089/api`.

### 🟦 Frontend

```bash
cd atencion-frontend
npm install
npm start
```

La aplicación quedará disponible en `http://localhost:4200`. La URL de la API se configura en `src/environments/environment.ts` (`apiUrl`).

## 🔑 Credenciales iniciales

Al iniciar por primera vez, la base de datos se siembra automáticamente con un usuario administrador:

| Campo | Valor |
|-------|-------|
| Email | `admin@municipio.pe` |
| Contraseña | `admin123` |
| Rol | `SUPER_ADMIN` |

> ⚠️ Cambiar esta contraseña en cualquier entorno distinto de desarrollo.

## 👥 Roles del sistema

| Rol | Descripción |
|-----|-------------|
| `SUPER_ADMIN` | Acceso total. |
| `ADMIN_AREA` | Administración de su área. |
| `FUNCIONARIO` | Atención de turnos desde el dashboard. |
| `RECEPCION_TOTEM` | Emisión y control de turnos en recepción. |

## 🧭 Rutas del frontend

| Ruta | Descripción |
|------|-------------|
| `/` | Página principal |
| `/login` | Inicio de sesión |
| `/totem` | Tótem de autoatención |
| `/recepcion` | Módulo de recepción |
| `/funcionario` | Dashboard del funcionario (requiere sesión) |
| `/tv/:id` | Pantalla de visualización por ID |
| `/admin` | Acceso administrativo |

## 🔌 API principal

Base: `http://localhost:8089/api` · Autenticación por **Bearer Token (JWT)**.

| Recurso | Prefijo | Descripción |
|---------|---------|-------------|
| Autenticación / Usuarios | `/usuarios` | Login, CRUD de usuarios, roles y contraseñas |
| Áreas | `/areas` | Árbol jerárquico de áreas y subáreas |
| Ciudadanos | `/ciudadanos` | Consulta por DNI y registro |
| Turnos | `/turnos` | Generación, llamado y gestión de tickets |
| Pantallas TV | `/pantallas` | Configuración y visualización pública |
| Campañas | `/campanas` | Contenido informativo para pantallas |
| Empresa | `/empresa` | Datos y logos institucionales |
| Reportes | `/reportes` | Estadísticas y auditoría de atenciones |

## 🧪 Pruebas y compilación

```bash
# Backend
cd atencion && ./mvnw test

# Frontend
cd atencion-frontend
npm test          # pruebas unitarias (Vitest)
npm run build     # compilación de producción en dist/
```

## 🔒 Notas de seguridad

- 🔑 Los secretos (contraseña de base de datos, token de RENIEC y clave JWT) se cargan desde variables de entorno o de `application-local.properties`, que **no** se versiona. Nunca editar secretos en `application.properties`.
- 🙈 `application-local.properties` y `.env` están incluidos en `.gitignore`.
- ♻️ Rotar las credenciales (contraseña de BD, token de RENIEC y clave JWT) antes de desplegar, especialmente si estuvieron expuestas en el historial de git.
- 🌐 La configuración de CORS del backend está abierta para desarrollo; restringir los orígenes permitidos en producción.
- 👤 Cambiar las credenciales por defecto del administrador antes de desplegar.

---

<div align="center">

Hecho con 🧡 para la gestión municipal

</div>
