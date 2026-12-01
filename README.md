# Login y Validación de Sesión — Angular + .NET 8 (Semana 6)

Aplicación full-stackconlocalStore (almacenamiento del nombre del usuario en localStorage), validación de sesión en el backend (.NET 8), cookie HttpOnly (SameSite=Lax), regeneración de sesión tras login y protección CSRF/XSRF.


## Estructura del Repositorio

Sana612:Seana6_LoginSesion/
   backend/ (API REST en .NET 8)
   frontend/ (Ang-18 SPA)
   pruebas.http (Pruebas HTTP)
   Semana6_LoginSesion.postman_collection.json (Postman)
   .gitignore
   README.md


## Puertos y Configuración

- Backend (.NET 8): http://localhost:5286 (backend/LoginApi/Properties/launchSettings.json).
- Frontend (Angular 18): http://localhost:4200 (ng serve --port 4200).
- Cookies incluidos: Semana6.AuthCookie (HttpOnly, SameSite=Lax), XSRF-TOKEN/X-XSRF-TOKEN y withCredentials: true.
- Variables/configuración: backend/LoginApi/appsettings.json (AuthSettings:DemoUser, AuthSettings:DemoPassword, AuthSettings:SessionMinutes), sobrescribibles con variables de entorno de .NET.


## Coàmo Ejecutar el Proyecto

### Backend (.NET 8)

$```bash
cd backend/LoginApi && dotnet build && dotnet run --launch-profile http
```

### Frontend (Angular 18)

```bash
cd frontend && npm install && npx ng serve --port 4200
```
