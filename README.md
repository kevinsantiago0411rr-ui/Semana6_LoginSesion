# Login y Validacion de Sesion - Angular + .NET 8 (Semana 6)

Aplicacion full-stack de autenticacion con almacenamiento del nombre de usuario en localStorage, validacion de sesion en el backend (.NET 8), cookie HttpOnly (SameSite=Lax), regeneracion de sesion tras login y proteccion CSRF/XSRF.

## Estructura del Repositorio

- backend/LoginApi: API REST en .NET 8 (Controllers, Services, Models)
- frontend: SPA en Angular 18 (services, interceptors, guards, pages)
- pruebas.http: Pruebas HTTP directas para endpoints
- Semana6_LoginSesion.postman_collection.json: Coleccion de Postman
- .gitignore: Exclusion de bin/, obj/, node_modules/, dist/, .angular/
- README.md: Documentacion del proyecto

## Puertos y Configuracion

- Backend (.NET 8): http://localhost:5286 (backend/LoginApi/Properties/launchSettings.json)
- Frontend (Angular 18): http://localhost:4200 (ng serve --port 4200 y CORS en backend/LoginApi/Program.cs)
- Cookies y seguridad: cookie Semana6.AuthCookie (HttpOnly, SameSite=Lax), token antiforgery en cookie XSRF-TOKEN / encabezado X-XSRF-TOKEN y peticiones con withCredentials: true.
- Variables de entorno / configuracion: en backend/LoginApi/appsettings.json se configuran AuthSettings:DemoUser, AuthSettings:DemoPassword y AuthSettings:SessionMinutes (se pueden sobrescribir con variables de entorno de .NET como AuthSettings__DemoUser y AuthSettings__DemoPassword, sin quemar secretos en el codigo).

## Como Ejecutar el Proyecto

Backend (.NET 8):
1. cd backend/LoginApi
2. dotnet build
3. dotnet run --launch-profile http

Frontend (Angular 18):
1. cd frontend
2. npm install
3. npx ng serve --port 4200

## Pruebas (.http y Postman)

- pruebas.http: peticiones de prueba para validar respuestas 401 y 400 desde VS Code.
- Semana6_LoginSesion.postman_collection.json: coleccion importable en Postman con los flujos de CSRF, login, validacion de sesion y logout.
