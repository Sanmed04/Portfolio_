# Portfolio

Portfolio dinámico con panel de administración para gestionar tus proyectos web.

## Cómo usar

- **Página principal:** muestra en grid los proyectos (título, descripción, enlace).
- **Panel admin:** solo para ti. Entrá a `/admin`, ingresá la contraseña y ahí podés agregar, editar y eliminar proyectos.

## Contraseña del admin

Por defecto la contraseña es `admin`. Para cambiarla:

1. Creá un archivo `.env` en la raíz del proyecto.
2. Agregá: `ADMIN_PASSWORD=tu_contraseña_secreta`

(Nunca subas `.env` a un repositorio público.)

## Desarrollo

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000). El admin está en [http://localhost:3000/admin](http://localhost:3000/admin).

## Producción

```bash
npm run build
npm start
```

Los proyectos se guardan en `data/projects.json`. En entornos como Vercel (serverless) ese archivo no persiste entre despliegues; para producción con persistencia conviene desplegar en Railway, Render o un VPS donde el sistema de archivos sea estable.
