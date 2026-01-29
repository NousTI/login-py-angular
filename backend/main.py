from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str

class RecoverPasswordRequest(BaseModel):
     email: str

@app.post("/api/login")
def login(data: LoginRequest):
    if not data.username or not data.password:
        return {"success": False, "message": "Usuario y contraseña son requeridos"}
    return {"success": True, "message": f"¡Bienvenido {data.username}!"}

@app.post("/api/register")
def register(data: RegisterRequest):
    if not data.username or not data.email or not data.password:
        return {"success": False, "message": "Usuario, email y contraseña son requeridos"}
    return {"success": True, "message": "Cuenta creada exitosamente"}

@app.post("/api/recover-password")
def recover_password(data: RecoverPasswordRequest):
    if not data.email:
        return {"success": False, "message": "El email es requerido"}
    return {"success": True, "message": f"Email enviado a {data.email}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
