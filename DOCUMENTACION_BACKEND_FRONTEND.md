# 📚 DOCUMENTACIÓN COMPLETA: BACKEND + FRONTEND CONECTADOS

## Tabla de Contenidos
1. [¿Por qué necesitamos un backend?](#parte-1-por-qué-necesitamos-un-backend)
2. [Arquitectura cliente-servidor](#parte-2-arquitectura-cliente-servidor)
3. [Los 4 pasos que hicimos](#parte-3-los-4-pasos-que-hicimos)
4. [Configurar Angular para HTTP](#parte-4-configurar-angular-para-hacer-peticiones-http)
5. [SweetAlert2](#parte-5-sweetalert2)
6. [Flujo completo](#parte-6-resumen-del-flujo-completo)
7. [Glosario técnico](#parte-7-tecnicismos-clave)

---

# PARTE 1: ¿POR QUÉ NECESITAMOS UN BACKEND?

## El problema inicial

Tu Angular solo tenía respuestas simuladas (falsas):

```typescript
login(username: string, password: string) {
    return { success: true, message: 'Bienvenido ' + username };
}
```

**¿El problema?**
- Esto es **local**. No se conecta con nada.
- Solo devuelve datos ficticios.
- No valida realmente el usuario.
- No guarda nada en una base de datos.

## La solución: Backend

Un backend es un servidor que:
- ✅ Recibe datos desde Angular
- ✅ Los procesa (valida, verifica, guarda)
- ✅ Responde con resultados reales
- ✅ Guarda datos en una base de datos

### Analogía práctica

**Sin backend (lo que tenías):**
```
Usuario: "¿Soy válido?"
Angular: "Sí, claro" (sin verificar realmente)
```

**Con backend (lo que hicimos):**
```
Usuario: "¿Soy válido?"
Angular: "Déjame preguntarle al servidor..."
Servidor: "Déjame verificar en la base de datos... Sí, eres válido"
Angular: "El servidor dice que sí"
```

---

# PARTE 2: ARQUITECTURA CLIENTE-SERVIDOR

## ¿Cómo se comunican?

```
┌─────────────────────────────────────────────────┐
│ NAVEGADOR (Angular) - puerto 4200               │
│                                                 │
│ 1. Usuario escribe: usuario="david"             │
│ 2. Hace clic en Login                           │
│ 3. Angular envía: POST HTTP                     │
└───────────────────────────┬─────────────────────┘
                            │
                    ↓ (petición HTTP)
                    
┌─────────────────────────────────────────────────┐
│ SERVIDOR (Python) - puerto 8000                 │
│                                                 │
│ 1. Recibe la petición POST                      │
│ 2. Procesa los datos                            │
│ 3. Responde: { success: true, ... }             │
└───────────────────────────┬─────────────────────┘
                            │
                    ↑ (respuesta HTTP)
                    
┌─────────────────────────────────────────────────┐
│ NAVEGADOR (Angular)                             │
│                                                 │
│ 1. Recibe la respuesta                          │
│ 2. Muestra SweetAlert2                          │
└─────────────────────────────────────────────────┘
```

## Términos clave

| Término | Significado |
|---------|-----------|
| **Cliente** | Tu navegador (Angular) |
| **Servidor** | El programa Python (FastAPI) |
| **Petición** | Datos que envía el cliente al servidor |
| **Respuesta** | Datos que devuelve el servidor al cliente |
| **Puerto** | "Canal" de comunicación (4200 para Angular, 8000 para Python) |

---

# PARTE 3: LOS 4 PASOS QUE HICIMOS

## Paso 1: Configurar el entorno Python

### Estructura de carpetas

```
ProyectoNous/
├── venv/              ← Entorno virtual
├── requirements.txt   ← Lista de librerías
└── backend/
    ├── main.py        ← Servidor principal
    ├── config.py      ← Configuraciones
    ├── routes/        ← Endpoints
    └── models/        ← Modelos de datos
```

### ¿Por qué `venv`?

**Virtual Environment** = "Contenedor aislado"

```
Computadora Global
├── Python 3.11
├── pip (gestor de paquetes)
└── Librerías globales (pygame, numpy, etc.)
    │
    └── ProyectoNous/
        └── venv/ ← Contenedor AISLADO
            └── Librerías SOLO para este proyecto
```

**¿Por qué es importante?**
- Evita conflictos entre proyectos
- Cada proyecto tiene sus propias versiones de librerías
- Ejemplo: Proyecto A usa Django 3.0, Proyecto B usa Django 4.0

**Comando para crear:**
```bash
python -m venv venv
```

**Comando para activar (Windows):**
```bash
venv\Scripts\activate
```

Sabrás que está activado porque verás `(venv)` al inicio de la terminal.

### ¿Qué es `requirements.txt`?

Archivo que lista todas las librerías necesarias:

```
fastapi
uvicorn
python-dotenv
```

**¿Para qué?**
- Documentar qué necesita tu proyecto
- Instalar todo de una vez: `pip install -r requirements.txt`
- Compartir el proyecto: Otros pueden instalar exactamente las mismas versiones

---

## Paso 2: Crear el servidor FastAPI

### Archivo: `backend/main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
```

### Import 1: FastAPI

```python
from fastapi import FastAPI
```

**¿Qué es FastAPI?**
- Framework web para crear APIs en Python
- Similar a: Express (Node.js), Rails (Ruby), Django (Python)
- Automáticamente crea un servidor HTTP

**¿Qué es HTTP?**
- **HyperText Transfer Protocol** = Protocolo para transferir datos en internet
- Es como el "idioma" que hablan los navegadores y servidores
- Métodos principales:
  - `GET`: Pedir datos
  - `POST`: Enviar datos
  - `PUT`: Actualizar datos
  - `DELETE`: Borrar datos

### Import 2: CORS

```python
from fastapi.middleware.cors import CORSMiddleware
```

**¿Qué es CORS?**
- **Cross-Origin Resource Sharing** = Compartir recursos entre orígenes
- **¿Qué problema resuelve?**
  - Por defecto, los navegadores no permiten que JavaScript en `localhost:4200` acceda a `localhost:8000`
  - ¿Por qué? Por seguridad (evitar ataques)
  - Pero durante desarrollo, SÍ queremos que se comuniquen

**¿Qué es un "origen"?**
- Es la combinación de: `protocolo + dominio + puerto`
- Ejemplos:
  - `http://localhost:4200` = origen 1 (Angular)
  - `http://localhost:8000` = origen 2 (Python)
  - Son DIFERENTES porque los puertos son diferentes

**¿Qué error ves sin CORS?**
```
Access to XMLHttpRequest at 'http://localhost:8000/api/login' from origin 
'http://localhost:4200' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**¿Cómo lo arreglamos?**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite CUALQUIER origen
    allow_credentials=True,  # Permite enviar cookies
    allow_methods=["*"],  # Permite GET, POST, PUT, DELETE
    allow_headers=["*"],  # Permite cualquier encabezado
)
```

**¿`allow_origins=["*"]`?**
- `"*"` = comodín = "cualquier origen"
- En producción: `allow_origins=["https://tudominio.com", "https://www.tudominio.com"]`

### Import 3: Pydantic

```python
from pydantic import BaseModel
```

**¿Qué es Pydantic?**
- Librería para **validación de datos con tipos**
- Define la estructura esperada de los datos

---

## Crear la app

```python
app = FastAPI()
```

**¿Qué hace?**
- Crea la aplicación
- Es el "contenedor" de todos los endpoints

**¿Qué es un endpoint?**
- Una "puerta" en tu servidor donde puedes enviar datos
- Ejemplo: `/api/login` es un endpoint
- Otro ejemplo: `/api/register`

---

## Definir modelos (estructura de datos)

```python
class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str

class RecoverPasswordRequest(BaseModel):
    email: str
```

**¿Qué es esto?**
- Define que el login **DEBE** tener:
  - `username`: texto (string)
  - `password`: texto (string)

**¿Para qué sirve?**
- **Validación automática**: Si Angular envía sin `username`, FastAPI rechaza
- **Documentación**: FastAPI genera automáticamente documentación interactiva

### Ejemplo de validación

**Angular envía esto:**
```json
{
  "username": "david",
  "password": "123"
}
```

**FastAPI crea automáticamente:**
```python
data = LoginRequest(username="david", password="123")
# Ahora puedo usar: data.username, data.password
```

**Si Angular olvida `username`:**
```json
{
  "password": "123"
}
```

**FastAPI responde con error 422:**
```json
{
  "detail": [
    {
      "loc": ["body", "username"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

---

## Crear los endpoints

```python
@app.post("/api/login")
def login(data: LoginRequest):
    return {"success": True, "message": f"¡Bienvenido {data.username}!"}
```

### Desglose del código

#### 1. El decorador `@app.post()`

```python
@app.post("/api/login")
```

**¿Qué es un decorador?**
- Función que modifica otra función
- Sintaxis: `@nombre_decorador`
- Ejemplo: `@app.post()` significa: "Esta función es un endpoint POST"

**¿POST?**
- **POST** = Enviar datos al servidor
- Diferencia con GET:
  - GET: `http://servidor.com/login?user=david&pass=123` (datos en URL, visible)
  - POST: Datos en el cuerpo (body), no visible

**¿Cuándo usar cada uno?**
- **GET**: Pedir datos (parámetros seguros)
- **POST**: Enviar datos sensibles (contraseña, datos personales)

#### 2. La ruta `/api/login`

```python
"/api/login"
```

- URL será: `http://localhost:8000/api/login`
- `/api` = convención para APIs
- `/login` = específico de este endpoint

#### 3. La función `login(data: LoginRequest)`

```python
def login(data: LoginRequest):
```

- **`data`**: Parámetro que recibe los datos enviados
- **`: LoginRequest`**: Type hint que dice "debe ser un LoginRequest"
- FastAPI automáticamente valida y crea el objeto

#### 4. El return

```python
return {"success": True, "message": f"¡Bienvenido {data.username}!"}
```

- Devuelve un diccionario Python
- FastAPI automáticamente lo convierte a JSON
- Angular lo recibe como objeto JavaScript

**Conversión:**
```
Python: {"success": True, "message": "..."}
        ↓ FastAPI convierte
JSON: {"success": true, "message": "..."}
      ↓ Angular recibe
JavaScript: {success: true, message: "..."}
```

---

## Ejecutar el servidor

```python
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### `if __name__ == "__main__"`

**¿Por qué?**
- Solo ejecuta si corres el archivo directamente
- Si alguien importa este archivo desde otro, NO ejecuta

**Ejemplo:**
```bash
# Ejecutar directamente
python backend/main.py  # ✅ Se ejecuta

# Importar desde otro archivo
from backend.main import app  # ❌ No se ejecuta
```

### `uvicorn.run()`

**¿Qué es Uvicorn?**
- **Servidor ASGI** (Asynchronous Server Gateway Interface)
- Es el programa que ejecuta FastAPI

**Parámetros:**
- `app`: La aplicación FastAPI
- `host="0.0.0.0"`: Escucha en TODOS los puertos
- `port=8000`: En el puerto 8000

**¿Qué es un puerto?**
- Es como un "canal" en tu computadora
- Tu PC tiene miles de puertos
- Cada servicio corre en un puerto diferente
- Ejemplo:
  - Puerto 8000: Python/FastAPI
  - Puerto 4200: Angular/desarrollo
  - Puerto 3000: Otro servidor
  - Puerto 443: HTTPS (internet)

---

# PARTE 4: CONFIGURAR ANGULAR PARA HACER PETICIONES HTTP

## El problema: Respuestas locales

**Antes:**
```typescript
login(username: string, password: string) {
    return { success: true, message: 'Bienvenido ' + username };  // ❌ Falso
}
```

**Problema:**
- Retorna respuesta INMEDIATAMENTE
- Angular no espera al servidor
- No es una petición real

## La solución: HttpClient

**Ahora:**
```typescript
import { HttpClient } from '@angular/common/http';

constructor(private http: HttpClient) {}

login(username: string, password: string) {
    return this.http.post(`http://localhost:8000/api/login`, {
      username,
      password,
    });
}
```

### Import HttpClient

```typescript
import { HttpClient } from '@angular/common/http';
```

**¿Qué es HttpClient?**
- Herramienta de Angular para hacer peticiones HTTP
- Envía datos al servidor
- Recibe respuestas del servidor

### Inyectar en el constructor

```typescript
constructor(private http: HttpClient) {}
```

**¿Qué es esto?**
- **Tecnicismo**: Dependency Injection (inyección de dependencias)
- Le decimos a Angular: "Necesito HttpClient en este servicio"
- Angular automáticamente lo crea y lo pasa al constructor

**¿Por qué es importante?**
- Evita crear manual: `const http = new HttpClient()`
- Angular maneja la creación y configuración
- Permite reutilizar el mismo HttpClient en toda la app

### Hacer la petición

```typescript
return this.http.post(`http://localhost:8000/api/login`, {
  username,
  password,
});
```

**Desglose:**
- `this.http.post()`: Método para hacer petición POST
- `http://localhost:8000/api/login`: URL del servidor
- `{ username, password }`: Datos a enviar (cuerpo de la petición)

**¿`username, password` es lo mismo que `{username: username, password: password}`?**
- Sí, es sintaxis de ES6
- Shorthand property names

**¿Qué devuelve?**
- Un **Observable** (no el resultado directamente)

---

## ¿Qué es un Observable?

### El problema: Async/Await

**Las peticiones HTTP tardan tiempo:**

```
Tiempo 0ms:   Angular hace: this.http.post(...)
Tiempo 1ms:   Angular espera respuesta
Tiempo 500ms: Servidor recibe y procesa
Tiempo 600ms: Servidor envía respuesta
Tiempo 650ms: Angular recibe respuesta
```

**¿Qué pasa si haces esto?**

```typescript
const resultado = this.http.post(...);
console.log(resultado);  // ¿Qué ves?
```

**Respuesta:**
```
Observable { ... }  // NO los datos
```

**¿Por qué?**
- En el momento 1ms, aún NO llegó la respuesta
- `resultado` es una promesa de que llegará

### La solución: Subscribe

```typescript
this.http.post(...).subscribe(
  (response) => {
    console.log(response);  // ✅ Aquí SÍ tenemos los datos
  }
);
```

**¿Qué hace `.subscribe()`?**
- "Sígueme los cambios"
- Cuando llegue la respuesta, ejecuta el callback

**Analogía del teléfono:**

```
Tú: "¿Me traen una pizza?"
Pizzería: "Te la traemos en 30 minutos"

Opción 1 (sin subscribe):
Tú: "OK" (y se va)
15 minutos después llega la pizza
Pero tú ya te fuiste. ❌

Opción 2 (con subscribe):
Tú: "Cuando llegue, me aviso"
30 minutos después llega la pizza
La pizzería te avisa y tú la recibes. ✅
```

---

## Usar en el componente Login

```typescript
login() {
    this.auth.login(this.username, this.password).subscribe(
      (response: any) => {
        // Primer callback: ¿Qué hacer cuando llega la respuesta?
        if (response.success) {
          Swal.fire('¡Éxito!', response.message, 'success');
        } else {
          Swal.fire('Error', response.message, 'error');
        }
        this.username = '';
        this.password = '';
      },
      (error) => {
        // Segundo callback: ¿Qué hacer si falla la petición?
        Swal.fire('Error de conexión', 'No se pudo conectar al servidor', 'error');
      }
    );
}
```

### Los dos callbacks

**Primer callback: Éxito**
```typescript
(response: any) => {
    // Se ejecuta cuando la petición es EXITOSA
    // response = {"success": true, "message": "¡Bienvenido david!"}
}
```

**Segundo callback: Error**
```typescript
(error) => {
    // Se ejecuta cuando la petición FALLA
    // Ejemplo: Servidor está apagado, no hay internet, etc.
}
```

### ¿Cuándo falla la petición?

- Servidor está apagado
- No hay internet
- CORS bloqueado
- Error 500 en el servidor

---

## Habilitar HttpClient en Angular

```typescript
// app.config.ts
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch())  // ← Agregamos esto
  ]
};
```

### ¿Qué es un provider?

**Tecnicismo**: Inyección de dependencias
- Le dice a Angular: "Esta herramienta está disponible en toda la app"
- Ejemplo: `provideHttpClient()` habilita HttpClient

### ¿Por qué `withFetch()`?

```python
provideHttpClient(withFetch())
```

**Hay dos formas de hacer peticiones HTTP en JavaScript:**

1. **XMLHttpRequest** (antigua)
   - Funciona, pero lenta
   - Más código necesario
   - Deprecada

2. **Fetch API** (moderna)
   - Rápida
   - Más simple
   - Recomendada

**`withFetch()` le dice a Angular: "Usa fetch en lugar de XMLHttpRequest"**

---

# PARTE 5: SWEETALERT2

## ¿Qué es?

Librería para mostrar ventanas emergentes bonitas (en lugar de `alert()` feo)

```typescript
import Swal from 'sweetalert2';

Swal.fire('¡Éxito!', 'Bienvenido david', 'success');
```

## Sintaxis

```javascript
Swal.fire(titulo, mensaje, tipo)
```

**Parámetros:**
- `titulo`: Título de la ventana
- `mensaje`: Mensaje a mostrar
- `tipo`: success, error, warning, info

## Tipos disponibles

| Tipo | Emoji | Color |
|------|-------|-------|
| `'success'` | ✅ | Verde |
| `'error'` | ❌ | Rojo |
| `'warning'` | ⚠️ | Amarillo |
| `'info'` | ℹ️ | Azul |

## Ejemplo completo

```typescript
if (response.success) {
  Swal.fire(
    '¡Éxito!',
    'Usuario creado correctamente',
    'success'
  );
} else {
  Swal.fire(
    'Error',
    'Usuario o contraseña incorrectos',
    'error'
  );
}
```

---

# PARTE 6: RESUMEN DEL FLUJO COMPLETO

## Paso a paso

```
1. Usuario entra a http://localhost:4200
   ↓
2. Ve el formulario de login
   ↓
3. Escribe usuario y contraseña
   ↓
4. Haz clic en el botón "Login"
   ↓
5. Se ejecuta: <form (ngSubmit)="login()">
   ↓
6. Angular ejecuta la función login() en login.ts
   ↓
7. Llama a: this.auth.login(this.username, this.password)
   ↓
8. auth.ts hace: this.http.post('http://localhost:8000/api/login', {username, password})
   ↓
9. Angular ENVÍA UNA PETICIÓN HTTP POST AL SERVIDOR PYTHON
   ↓
10. Python (FastAPI) en backend/main.py recibe en: @app.post("/api/login")
    ↓
11. FastAPI valida los datos con LoginRequest
    ↓
12. Ejecuta la función login(data)
    ↓
13. Devuelve: {"success": true, "message": "¡Bienvenido david!"}
    ↓
14. FastAPI convierte a JSON y envía al navegador
    ↓
15. Angular recibe en: .subscribe((response) => { ... })
    ↓
16. Verifica: if (response.success) { ... }
    ↓
17. Ejecuta: Swal.fire('¡Éxito!', response.message, 'success')
    ↓
18. Muestra la ventana bonita en el navegador
    ↓
19. Usuario ve el mensaje de éxito
```

## Diagrama de comunicación

```
NAVEGADOR (Angular)          SERVIDOR (Python)
────────────────────────    ─────────────────────

login() en login.ts
    │
    ├─→ this.auth.login()
    │
    ├─→ this.http.post()
    │
    └─→ 🌐 ENVÍA PETICIÓN HTTP POST
                              │
                              ├─→ FastAPI recibe
                              │
                              ├─→ Valida datos
                              │
                              ├─→ login() function
                              │
                              └─→ 🌐 ENVÍA RESPUESTA JSON
    │
    ├─→ .subscribe()
    │
    ├─→ Recibe response
    │
    ├─→ Verifica if (response.success)
    │
    └─→ Swal.fire()
                │
                └─→ Muestra ventana bonita
```

---

# PARTE 8: VALIDACIONES Y MANEJO DE ERRORES

## ¿Por qué validar?

**Sin validaciones:**
```
Usuario: [vacío]
Contraseña: [vacío]
→ Envía al servidor
→ Servidor rechaza
→ Error innecesario
```

**Con validaciones:**
```
Usuario: [vacío]
Contraseña: [vacío]
→ Clic en Login
→ Angular valida ANTES
→ Error inmediato (sin petición)
```

## Dos capas de validación

### Capa 1: Frontend (Angular)

**Dónde:** `login.ts`

```typescript
login() {
    // Validar ANTES de enviar
    if (!this.username || !this.password) {
      Swal.fire('Error', 'Usuario y contraseña son requeridos', 'error');
      return;  // NO envía
    }
    
    // Si pasó validación, envía
    this.auth.login(this.username, this.password).subscribe(...);
}
```

**Ventajas:**
- ⚡ Rápido (no hay viaje al servidor)
- 👍 Mejor experiencia de usuario
- 📊 Ahorra ancho de banda

### Capa 2: Backend (Python)

**Dónde:** `main.py`

```python
@app.post("/api/login")
def login(data: LoginRequest):
    # Validación de seguridad
    if not data.username or not data.password:
        return {
            "success": False,
            "message": "Usuario y contraseña son requeridos"
        }
    
    # Procesar datos
    return {"success": True, "message": "..."}
```

**Ventajas:**
- 🔒 Por seguridad (no confías en el cliente)
- 🛡️ Alguien podría enviar peticiones directas (Postman, curl)

## Flujo de validaciones

```
┌──────────────────────────────┐
│ Usuario llena formulario     │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────────────┐
│ Angular: ¿Están llenos los campos?   │
└──────────────┬───────────────────────┘
               │
        ┌──────┴──────┐
        │             │
       NO            YES
        │             │
        ↓             ↓
    Error       ┌─────────────────────┐
    (sin        │ Enviar al servidor  │
    petición)   └────────┬────────────┘
                         │
                         ↓
                ┌──────────────────────────────┐
                │ Python: ¿Son válidos?        │
                └────────┬─────────────────────┘
                         │
                  ┌──────┴──────┐
                  │             │
                 NO            YES
                  │             │
                  ↓             ↓
                Error        Success
                (validación) (procesado)
```

---



## Glosario

| Término | Significado | Ejemplo |
|---------|-----------|---------|
| **API** | Application Programming Interface. Interfaz para comunicarse con un servidor | `/api/login` es un endpoint de la API |
| **HTTP** | HyperText Transfer Protocol. Protocolo para internet | Forma en que Angular y Python se comunican |
| **POST** | Petición HTTP para enviar datos | Login, registro (datos sensibles) |
| **GET** | Petición HTTP para pedir datos | Listar usuarios, obtener perfil |
| **JSON** | JavaScript Object Notation. Formato de datos | `{ "username": "david" }` |
| **Observable** | Promesa asincrónica en Angular | Necesita `.subscribe()` para obtener datos |
| **CORS** | Cross-Origin Resource Sharing. Permite comunicación entre orígenes | Permite que Angular en 4200 hable con Python en 8000 |
| **Endpoint** | "Puerta" en el servidor para recibir peticiones | `/api/login`, `/api/register` |
| **Middleware** | Software que se ejecuta en el medio de las peticiones | `CORSMiddleware` procesa CORS |
| **Virtual Environment** | Contenedor aislado de Python para un proyecto | Instala librerías solo para este proyecto |
| **Framework** | Conjunto de herramientas para desarrollar | FastAPI, Angular, Django |
| **Async/Await** | Forma de esperar peticiones asincrónicas | Alternativa a `.subscribe()` (más nuevo) |
| **Type Hint** | Indicar el tipo de una variable | `data: LoginRequest` |
| **Decorador** | Función que modifica otra función | `@app.post()`, `@Component()` |
| **Callback** | Función que se ejecuta cuando algo ocurre | El callback en `.subscribe()` |
| **Puerto** | "Canal" de comunicación en la computadora | 4200 (Angular), 8000 (Python), 443 (HTTPS) |

---

## Arquitectura típica

```
CLIENTE (Frontend)
├── HTML (templates)
├── CSS (estilos)
├── JavaScript/TypeScript
│   ├── Componentes
│   ├── Servicios (HttpClient)
│   └── Lógica

        ↕️ HTTP (JSON)

SERVIDOR (Backend)
├── API endpoints
├── Lógica de negocio
├── Validaciones
└── Base de datos
```

---

## Ciclo de vida de una petición (con validaciones)

```
1. PREPARACIÓN (Cliente)
   - Usuario interactúa con formulario
   - Angular valida campos (¿vacíos?)
   
   ├─ Si vacío → Error local (sin petición)
   └─ Si lleno → Continúa
   
2. ENVÍO
   - HttpClient convierte a JSON
   - HTTP POST con datos
   - Viaja por internet

3. RECEPCIÓN (Servidor)
   - FastAPI recibe
   - Pydantic valida estructura

4. VALIDACIÓN (Servidor)
   - ¿Están llenos los campos?
   
   ├─ Si vacío → Error (success: false)
   └─ Si lleno → Continúa

5. PROCESAMIENTO (Servidor)
   - Ejecuta lógica
   - Interactúa con base de datos

6. RESPUESTA (Servidor)
   - Crea diccionario Python
   - FastAPI convierte a JSON
   - Envía por HTTP

7. RECEPCIÓN (Cliente)
   - Angular recibe JSON
   - Verifica: response.success?
   
   ├─ Si false → Error (Swal.fire error)
   └─ Si true → Éxito (Swal.fire success)

8. RENDERIZACIÓN (Cliente)
   - Muestra SweetAlert2
   - Limpia formulario
```

---

## Validaciones

### Frontend (Angular) - Antes de enviar

```typescript
login() {
    // Validar que no estén vacíos ANTES de enviar al servidor
    if (!this.username || !this.password) {
      Swal.fire('Error', 'Usuario y contraseña son requeridos', 'error');
      return;  // NO envía la petición
    }
    
    // Si llegó aquí, los campos están llenos
    this.auth.login(this.username, this.password).subscribe(...);
}
```

**¿Por qué?**
- Ahorras una petición innecesaria al servidor
- El usuario ve el error inmediatamente
- Es más rápido

### Backend (Python) - Doble validación

```python
@app.post("/api/login")
def login(data: LoginRequest):
    # Validación de seguridad
    if not data.username or not data.password:
        return {"success": False, "message": "Usuario y contraseña son requeridos"}
    
    # Si llegó aquí, procesar datos
    return {"success": True, "message": f"¡Bienvenido {data.username}!"}
```

**¿Por qué?**
- Por seguridad (no confías solo en el cliente)
- Alguien podría saltarse Angular y enviar peticiones directas

---

## Errores comunes

| Error | Causa | Solución |
|-------|-------|----------|
| CORS Error | No agregaste CORS en FastAPI | Agregar `app.add_middleware(CORSMiddleware, ...)` |
| `Cannot read property 'message' of undefined` | No esperaste respuesta (sin subscribe) | Usa `.subscribe()` en lugar de asignación directa |
| `Module not found` | No instalaste librerías | `pip install -r requirements.txt` |
| Servidor no responde | Puerto 8000 no está escuchando | Asegúrate de ejecutar `python backend/main.py` |
| `import error` | Importaste mal | Verifica la ruta y el nombre del módulo |
| Cambios en Python no se ven | Servidor no se reinició | Presiona `Ctrl + C` en la terminal y ejecuta de nuevo |
| Puerto ya en uso | Hay otro servidor en ese puerto | Usa otro puerto: `ng serve --port 4300` |

---

## Próximos pasos recomendados

1. **Base de datos**
   - SQLite para desarrollo
   - PostgreSQL para producción

2. **Autenticación real**
   - Hash de contraseñas (bcrypt)
   - Tokens JWT
   - Cookies de sesión

3. **Validaciones mejoradas**
   - Email válido
   - Contraseña fuerte
   - Campos requeridos

4. **Manejo de errores**
   - Try/except en Python
   - Error handling en Angular

5. **Deployment**
   - Subir a la nube (Heroku, AWS, etc.)
   - Configurar HTTPS

---

## Referencias útiles

- **FastAPI**: https://fastapi.tiangolo.com/
- **Angular**: https://angular.io/
- **Pydantic**: https://docs.pydantic.dev/
- **HttpClient**: https://angular.io/api/common/http/HttpClient
- **SweetAlert2**: https://sweetalert2.github.io/

---

**Documento creado**: 27 de enero de 2026
**Versión**: 2.0 (Actualizado con validaciones)
**Último actualizado**: 27 de enero de 2026

---

## Changelog (cambios)

### Versión 2.0
- ✅ Agregada sección "Validaciones y Manejo de Errores"
- ✅ Explicación de dos capas de validación (frontend + backend)
- ✅ Flujo de validaciones con diagrama
- ✅ Ciclo de vida actualizado con validaciones
- ✅ Errores comunes mejorados (agregar puerto en uso)
