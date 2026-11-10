<p align="center">
  <img src="assets/images/hito-logo.png" alt="Logo de Hito" width="160" />
</p>

<h1 align="center">Hito</h1>

<p align="center"><strong>Tus cerros, tus cumbres.</strong><br/>
App móvil para descubrir cerros de Chile, registrar tus cumbres y compartirlas.</p>

---

## Qué es

Hito es una app de senderismo pensada para quienes suben cerros los fines de semana. Muestra rutas con su dificultad, distancia y desnivel, registra cada cumbre alcanzada y genera una tarjeta para compartir en redes. Los retos y el ranking motivan a volver a subir y a invitar amigos.

> **Estado:** prototipo funcional (v0.1) con datos de ejemplo. Corre en Android y iPhone.

## Funcionalidades

- **Explorar cerros** con filtros por dificultad y un reto de cumbres con barra de avance.
- **Ficha de cada cerro**: altitud, desnivel, distancia, tiempo estimado, descripción y acceso.
- **Marcar cumbre** y generar una **tarjeta de cumbre** para compartir.
- **Mis cumbres**: historial con desnivel acumulado y cumbre más alta.
- **Ranking** entre montañistas.
- **Perfil con insignias** que se desbloquean según tus logros.

## Stack

| Capa | Tecnología |
|---|---|
| App móvil | React Native + Expo (SDK 58) |
| Lenguaje | TypeScript en modo estricto |
| Navegación | Expo Router (rutas por archivos, pestañas nativas) |
| Gráficos | react-native-svg (ilustraciones vectoriales de los cerros) |
| Backend (próximo) | Supabase: Postgres + PostGIS, autenticación y almacenamiento |

## Estructura

```
src/
├── app/                 # Pantallas (cada archivo es una ruta)
│   ├── (tabs)/          # Explorar, Mis cumbres, Ranking, Perfil
│   ├── cerro/[id].tsx   # Detalle de un cerro
│   └── cumbre/[id].tsx  # Tarjeta de cumbre (modal)
├── components/          # Componentes reutilizables de UI
├── constants/theme.ts   # Colores y espaciados de la marca
└── data/                # Datos de ejemplo y estado de la app
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior y la app **Expo Go** en tu celular.

```bash
npm install
npx expo start
```

Escanea el código QR con Expo Go (Android) o con la cámara (iPhone). El celular y el computador deben estar en la misma red Wi‑Fi.

Verificación de código:

```bash
npx tsc --noEmit   # tipos
npx expo lint      # estilo
```

## Hoja de ruta

- [x] Prototipo navegable con identidad visual propia
- [ ] Backend con Supabase: cuentas de usuario y cumbres guardadas
- [ ] Validación de cumbre por GPS
- [ ] Mapa con cerros y rutas
- [ ] Tarjeta de cumbre como imagen para historias de Instagram
- [ ] Publicación en Google Play y App Store

## Autor

Desarrollado por **Bryam Arciniegas**, estudiante de Ingeniería en Informática.

© 2026 Bryam Arciniegas. Todos los derechos reservados.
