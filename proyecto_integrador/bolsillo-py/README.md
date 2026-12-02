# Bolsillo PY

Aplicación móvil para registrar ingresos y gastos en guaraníes, organizar cuentas de bancos y financieras de Paraguay y consultar un resumen de la situación financiera.

## Funcionalidades

- Registro de ingresos y gastos con monto, descripción, categoría y cuenta.
- Creación y eliminación de categorías personalizadas.
- Cuentas de efectivo, cajas básicas, cajas de ahorro y tarjetas de crédito.
- Saldos por cuenta, movimientos filtrables y gráficos por categoría.
- Persistencia local de cuentas, movimientos y categorías con AsyncStorage.
- Captura opcional de comprobantes para gastos. Las fotos se guardan en el dispositivo y se muestran en el historial; no se envían al backend.
- Consulta opcional de asesoría financiera y conexión con un backend Node.js. El endpoint de sincronización está disponible en el contexto de la app, aunque todavía no tiene un control en la interfaz.

## Requisitos

- Node.js y npm.
- Expo Go compatible con el SDK 58 para probar en un dispositivo, o un emulador Android/iOS.
- Para usar la cámara, ejecutar la aplicación móvil en un dispositivo o emulador con cámara disponible. En Expo Go, la compatibilidad depende de la versión de Expo Go; también se puede generar un development build.
- El backend es opcional: las funciones locales de cuentas, movimientos y estadísticas no lo necesitan.

## Instalación y ejecución

```bash
npm install
npx expo start
```

Desde la terminal de Expo, abre la aplicación en Expo Go o en un emulador. También puedes iniciar directamente con:

```bash
npm run android
npm run ios
npm run web
```

Los comandos de iOS requieren macOS y Xcode. La captura de comprobantes está disponible en Android e iOS; el resto de la aplicación también puede ejecutarse en web.

## Backend opcional

La app usa `EXPO_PUBLIC_API_URL` como dirección base para estos endpoints:

- `POST /api/cda/asesoria`
- `POST /api/finanzas/sync`

Si no se configura la variable, se usa `http://10.0.2.2:3000`, que apunta al equipo anfitrión desde el emulador Android. Para otros entornos, crea `.env.local` en la raíz y establece la URL accesible desde el dispositivo, por ejemplo:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.25:3000
```

Usa la IP y el puerto reales de tu servidor. En un teléfono físico, el equipo y el teléfono deben poder comunicarse por la red. Reinicia Expo después de cambiar la variable.

## Estructura

```text
App.js
src/
  components/   Componentes visuales compartidos
  context/      Estado financiero y persistencia local
  data/         Entidades financieras paraguayas
  navigation/   Navegación por pestañas
  screens/      Inicio, registro, movimientos y estadísticas
  services/     Solicitudes HTTP al backend
assets/
  bancos/       Imágenes de entidades financieras
```

## Datos y privacidad

Los datos financieros y las categorías se guardan localmente con AsyncStorage, que no cifra la información. No guardes contraseñas, números completos de tarjetas ni otros secretos. Los comprobantes se copian al almacenamiento privado de la aplicación y se eliminan al borrar el movimiento correspondiente o al usar la limpieza de datos. La asesoría y la sincronización envían al backend los datos del movimiento, pero no la ruta local de la foto.

## Tecnologías

- Expo SDK 58 y React Native.
- React Navigation con pestañas.
- Context API y AsyncStorage.
- `expo-camera` y `expo-file-system` para comprobantes locales.
- `react-native-svg` para el gráfico de gastos.

## Estado del proyecto

La app ya implementa navegación, formularios, estado compartido, almacenamiento local, estadísticas y conexión HTTP opcional. Para probar cámara y permisos, usa un dispositivo o emulador compatible; la vista previa de Expo web no puede reemplazar esa comprobación.
