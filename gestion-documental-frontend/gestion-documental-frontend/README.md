# gestion-documental-frontend

Frontend Angular con:
- Login + JWT en localStorage
- Guards (AuthGuard) para rutas protegidas
- Interceptor (AuthInterceptor) que añade `Authorization: Bearer <token>`
- Pantallas: Menú principal, listado de proyectos con búsqueda, formulario de proyecto, informes (pie chart), lista de usuarios

## Requisitos
- Node.js LTS
- Angular CLI (recomendado): `npm i -g @angular/cli`

## Ejecutar
```bash
npm install
npm start
```

## Configuración de API
Edita:
- `src/environments/environment.ts`

Por defecto:
- API base: `http://localhost:8080/api`
- Login: POST `.../auth/login` (espera `{ token: "..." }` o `{ jwt: "..." }`)
- Proyectos: `/projects`
- Usuarios: `/users`
