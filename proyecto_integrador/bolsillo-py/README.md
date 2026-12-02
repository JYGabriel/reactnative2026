# Bolsillo PY

Bolsillo PY es una aplicación financiera móvil, multiplataforma y orientada a uso personal, desarrollada con Expo y React Native. Permite registrar ingresos y gastos en guaraníes, organizar cuentas de entidades financieras paraguayas, administrar categorías, adjuntar comprobantes locales y consultar estadísticas de los movimientos.

El proyecto está pensado para que la información financiera principal permanezca disponible sin conexión y dentro del dispositivo. La integración HTTP con un backend es opcional y no es necesaria para utilizar cuentas, movimientos, categorías, filtros ni estadísticas.

---

## Contenido

- [Funcionalidades principales](#funcionalidades-principales)
- [Registro e ingreso con contraseña](#registro-e-ingreso-con-contraseña)
- [Entidades y productos compatibles](#entidades-y-productos-compatibles)
- [Uso de la aplicación](#uso-de-la-aplicación)
- [Arquitectura del proyecto](#arquitectura-del-proyecto)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Requisitos del entorno](#requisitos-del-entorno)
- [Instalación](#instalación)
- [Ejecución](#ejecución)
- [Configuración del backend](#configuración-del-backend)
- [Persistencia y datos](#persistencia-y-datos)
- [Comprobantes y cámara](#comprobantes-y-cámara)
- [Scripts disponibles](#scripts-disponibles)
- [Generación de builds](#generación-de-builds)
- [Pruebas y validación](#pruebas-y-validación)
- [Solución de problemas](#solución-de-problemas)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Estado del proyecto](#estado-del-proyecto)

---

## Funcionalidades principales

### Gestión financiera

- Registrar ingresos y gastos.
- Indicar monto, categoría, descripción y cuenta asociada.
- Actualizar automáticamente el saldo de la cuenta seleccionada.
- Revertir automáticamente el saldo al eliminar un movimiento.
- Mostrar el saldo total entre todas las cuentas.
- Mantener un saldo separado para efectivo y otros productos financieros.
- Calcular ingresos totales y gastos totales a partir del historial.

### Cuentas y productos

- Cuenta inicial de efectivo.
- Agregar cuentas vinculadas a bancos y financieras paraguayas.
- Definir un alias personalizado para cada producto.
- Registrar un saldo inicial.
- Admitir caja básica, caja de ahorro y tarjeta de crédito.
- Registrar límite de crédito, día de cierre y día de vencimiento en tarjetas.
- Eliminar productos y sus representaciones visuales sin permitir eliminar la cuenta de efectivo.

### Movimientos

- Consultar ingresos y gastos en una lista cronológica.
- Filtrar movimientos por tipo.
- Visualizar fecha, cuenta, categoría, descripción y monto.
- Eliminar movimientos con confirmación.
- Eliminar el comprobante asociado cuando corresponda.

### Categorías

- Categorías predeterminadas para gastos.
- Categorías predeterminadas para ingresos.
- Creación de categorías personalizadas.
- Eliminación de categorías personalizadas.
- Prevención de nombres reservados o vacíos.
- Eliminación de duplicados de forma insensible a mayúsculas y minúsculas.

Las categorías disponibles se combinan entre categorías base y categorías creadas por el usuario. La categoría `Otros` permanece disponible como alternativa.

### Estadísticas

- Total de ingresos.
- Total de gastos.
- Diferencia entre ingresos y gastos.
- Distribución por categoría.
- Representación gráfica de gastos.
- Resúmenes relacionados con las cuentas y el historial disponible.

### Conexión opcional

- Envío de asesoría financiera a un endpoint HTTP externo.
- Sincronización opcional del estado financiero.
- Los comprobantes locales no se incluyen en el backend.
- Si el servidor no está configurado o no es accesible, las funciones locales continúan disponibles.

---

## Registro e ingreso con contraseña

Al iniciar la aplicación por primera vez, el usuario debe crear una contraseña. Desde ese momento, la aplicación muestra una pantalla de acceso antes de permitir la navegación hacia las cuentas y movimientos.

### Creación inicial

1. Abrir Bolsillo PY.
2. Introducir una contraseña de al menos cuatro caracteres.
3. Repetir la contraseña en el campo de confirmación.
4. Pulsar **Crear contraseña**.

### Ingreso posterior

1. Abrir la aplicación.
2. Introducir la contraseña configurada.
3. Pulsar **Ingresar**.

El usuario puede mostrar u ocultar el texto de la contraseña. Después de una contraseña incorrecta, se muestra un mensaje de error y el campo se limpia.

### Bloqueo automático

La aplicación bloquea el acceso cuando el estado de React Native cambia de activo a segundo plano. Esto incluye:

- Enviar Bolsillo PY al segundo plano.
- Abrir otra aplicación.
- Regresar a la pantalla principal del dispositivo.
- Bloquear o suspender el dispositivo.

Al volver a la aplicación, se solicita nuevamente la contraseña antes de mostrar las funciones financieras.

El bloqueo se implementa con `AppState` en el contexto de autenticación. Una sesión desbloqueada no permanece activa durante el segundo plano.

### Cerrar sesión manualmente

La pantalla de inicio incluye un botón con el icono de salida. Al pulsarlo, se vuelve inmediatamente a la pantalla de contraseña sin eliminar los datos financieros.

### Restablecer contraseña

Desde la pantalla de ingreso existe la opción **Restablecer contraseña**.

Al seleccionarla:

1. La aplicación solicita confirmación.
2. El usuario puede cancelar o continuar.
3. Se elimina la contraseña almacenada.
4. Se vuelve a mostrar la creación inicial.
5. El usuario define una nueva contraseña y la confirma.

El restablecimiento elimina únicamente la contraseña. Las cuentas, movimientos, categorías y comprobantes locales no se borran.

> Esta opción es una recuperación local. No realiza autenticación mediante correo electrónico, SMS ni servidor. Cualquier persona con acceso al dispositivo puede restablecerla si puede alcanzar esa opción.

---

## Entidades y productos compatibles

La aplicación incluye una lista de entidades financieras paraguayas. Las cuentas muestran nombre, tipo, color y, cuando está disponible, el logo correspondiente.

Los productos admitidos son:

| Tipo | Uso |
|---|---|
| Caja Básica | Producto financiero básico |
| Caja de Ahorro | Producto de ahorro con alias configurable |
| Tarjeta de Crédito | Producto con límite y fechas de cierre/vencimiento |
| Efectivo | Cuenta inicial fija que no puede eliminarse |

El archivo [src/data/entidadesPY.js](src/data/entidadesPY.js) contiene la información de las entidades. Los recursos gráficos se encuentran en [assets/bancos](assets/bancos).

---

## Uso de la aplicación

### Pantalla Inicio

La pantalla inicial muestra:

- Nombre de la aplicación.
- Botón para cerrar sesión.
- Saldo total.
- Cantidad de cuentas.
- Acciones para agregar productos.
- Lista de cuentas.
- Saldo, entidad, alias y detalles de tarjeta.
- Acción para eliminar cuentas no relacionadas con efectivo.

### Pantalla Agregar

Permite registrar un movimiento. Incluye:

- Tipo ingreso o gasto.
- Monto en guaraníes.
- Categoría.
- Descripción.
- Cuenta asociada.
- Cámara o galería para adjuntar una foto, si la plataforma lo permite.
- Creación de categorías personalizadas.

### Pantalla Movimientos

Permite revisar el historial y eliminar movimientos de forma reversible desde el punto de vista del saldo.

Los movimientos eliminados:

- Desaparecen del historial.
- Reducen o añaden nuevamente el efecto anterior sobre el saldo.
- Eliminan el comprobante local si existía.

### Pantalla Estadísticas

Presenta:

- Métricas de ingresos y gastos.
- Saldo neto.
- Distribución por categorías.
- Vista gráfica de gastos.

---

## Arquitectura del proyecto

```text
bolsillo-py/
├── App.js
├── app.json
├── index.js
├── package.json
├── assets/
│   └── bancos/
└── src/
    ├── components/
    │   ├── AppLayout.js
    │   └── EntidadLogo.js
    ├── context/
    │   ├── AuthContext.js
    │   └── FinanceContext.js
    ├── data/
    │   └── entidadesPY.js
    ├── navigation/
    │   └── AppNavigator.js
    ├── screens/
    │   ├── AgregarScreen.js
    │   ├── EstadisticasScreen.js
    │   ├── InicioScreen.js
    │   ├── LoginScreen.js
    │   └── MovimientosScreen.js
    └── services/
        └── api.js
```

### Responsabilidades

#### [App.js](App.js)

Define los proveedores superiores:

- `SafeAreaProvider`.
- `AuthProvider`.
- `FinanceProvider`.
- Navegador de React Navigation.

#### [AuthContext.js](src/context/AuthContext.js)

Controla el estado de autenticación local:

- Carga inicial de la contraseña.
- Creación de la contraseña.
- Validación del ingreso.
- Cierre manual de sesión.
- Bloqueo al cambiar `AppState`.
- Restablecimiento local.

#### [FinanceContext.js](src/context/FinanceContext.js)

Centraliza toda la información financiera:

- Cuentas.
- Movimientos.
- Categorías.
- Totales.
- Cálculo de saldos.
- Persistencia con `AsyncStorage`.
- Eliminación de comprobantes.
- Limpieza general.
- Solicitudes al backend.

#### Navegación

[AppNavigator.js](src/navigation/AppNavigator.js) utiliza:

- Navegación nativa para alternar entre ingreso y aplicación.
- Navegación por pestañas para las cuatro pantallas principales.

#### Servicios HTTP

[api.js](src/services/api.js) contiene la construcción de URL, headers, timeout, parseo de respuesta y manejo de errores HTTP.

---

## Tecnologías utilizadas

- Expo SDK 58.
- React 19.
- React Native 0.88.
- React Navigation 7.
- React Native Safe Area Context.
- `@expo/vector-icons`.
- `expo-linear-gradient`.
- `expo-secure-store`.
- `@react-native-async-storage/async-storage`.
- `expo-camera`.
- `expo-file-system`.
- `react-native-svg`.
- ESLint con configuración Expo.

---

## Requisitos del entorno

### Software

- Node.js compatible con las dependencias actuales.
- npm incluido con Node.js.
- Expo CLI a través de `npx`.
- Git opcional, recomendado para control de versiones.
- Emulador Android o iOS, o Expo Go compatible.

### Android

- Android Studio para emulación local.
- Android SDK configurado.
- Puerto local disponible para Metro.
- Permiso de cámara para comprobantes.

### iOS

- macOS.
- Xcode.
- Simulador de iOS.
- Permiso de cámara para comprobantes.

### Web

- Navegador moderno.
- La contraseña usa almacenamiento local web.
- La cámara utiliza las capacidades disponibles del navegador y requiere permisos.

---

## Instalación

Desde la raíz del proyecto:

```bash
npm install
```

También se pueden usar los paquetes que ya están bloqueados por `package-lock.json`:

```bash
npm ci
```

`npm ci` es preferible en entornos limpios o CI porque reinstala exactamente las versiones registradas en el lockfile.

---

## Ejecución

### Inicio general

```bash
npm start
```

También puede utilizarse:

```bash
npx expo start
```

Desde la terminal de Expo se puede escoger navegador, emulador o generar un código QR.

### Android

```bash
npm run android
```

O directamente:

```bash
npx expo start --android
```

### iOS

```bash
npm run ios
```

O directamente:

```bash
npx expo start --ios
```

Este comando requiere macOS y Xcode.

### Web

```bash
npm run web
```

O directamente:

```bash
npx expo start --web
```

### Dispositivo físico

1. Instalar una versión compatible de Expo Go.
2. Ejecutar `npx expo start`.
3. Conectar ambos dispositivos a una red que permita la comunicación.
4. Escanear el código QR o escribir manualmente la URL.

---

## Configuración del backend

La URL base se obtiene de `EXPO_PUBLIC_API_URL`. Si no existe, se utiliza:

```text
http://10.0.2.2:3000
```

Esa dirección permite conectar desde un emulador Android estándar con un servidor que se ejecuta en el equipo anfitrión.

### Configurar desde `.env.local`

Crear el archivo en la raíz:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.25:3000
```

Debe reemplazarse la dirección por la IP accesible desde el dispositivo.

Ejemplos:

| Entorno | Ejemplo |
|---|---|
| Emulador Android | `http://10.0.2.2:3000` |
| Servidor local y teléfono físico | `http://192.168.1.25:3000` |
| Servidor de desarrollo | `http://mi-servidor.example.com:3000` |
| Producción HTTPS | `https://api.example.com` |

Después de modificar la variable, reiniciar el proceso de Expo para que Metro vuelva a generar el bundle.

### Endpoints esperados

#### Asesoría CDA

```text
POST /api/cda/asesoria
```

Payload aproximado:

```json
{
  "saldoTotal": 0,
  "totalIngresos": 0,
  "totalGastos": 0,
  "cuentas": [],
  "movimientos": []
}
```

#### Sincronización financiera

```text
POST /api/finanzas/sync
```

Recibe el mismo estado financiero básico: totales, cuentas y movimientos sin la ruta local del comprobante.

El servicio espera JSON, establece `Content-Type: application/json`, acepta hasta ocho segundos y informa:

- Respuestas HTTP que no sean exitosas.
- Respuestas con `message` o `error`.
- Tiempo de espera agotado.
- Errores de red.
- Respuestas con JSON inválido.

---

## Persistencia y datos

### Datos financieros

Las cuentas, movimientos y categorías se guardan con `AsyncStorage` en dispositivos Android, iOS y web.

Claves utilizadas:

| Función | Clave |
|---|---|
| Cuentas | `@bolsillo_py:cuentas_v1` |
| Movimientos | `@bolsillo_py:movimientos_v1` |
| Categorías personalizadas | `@bolsillo_py:categorias_personalizadas_v1` |
| Contraseña web | `@bolsillo_py:password_v1` |

En Android e iOS, la contraseña se intenta almacenar con `expo-secure-store` bajo la clave `bolsillo_py_password`.

Los datos se cargan al iniciar `FinanceProvider`. Solo se vuelven a guardar después de completar la carga inicial, evitando que el estado vacío sobrescriba datos existentes durante el arranque.

### Normalización

La aplicación normaliza los datos recuperados para tolerar cambios o datos incompletos:

- Convierte montos a números válidos.
- Normaliza productos de cuenta.
- Deduplica categorías.
- Evita categorías personalizadas duplicadas.
- Reestablece valores de tarjeta cuando no corresponden.
- Convierte límites y días mensuales a formatos válidos.

### Carga inicial

Si no existe información previa, se crea:

- Una cuenta de efectivo.
- Saldo cero.
- Sin movimientos.
- Sin categorías personalizadas.

### Limpieza

La función `limpiarTodo` elimina:

- Cuentas almacenadas.
- Movimientos almacenados.
- Categorías personalizadas.
- Comprobantes locales asociados.
- Estado temporal de asesoría.

No elimina automáticamente la contraseña. Para borrar por completo la configuración local hay que restablecerla o utilizar las herramientas de almacenamiento del sistema.

---

## Comprobantes y cámara

Los comprobantes solo se usan para gastos. Al tomar o seleccionar una foto, el archivo se copia al directorio privado de la aplicación:

```text
documentos/comprobantes/
```

En Android e iOS, el movimiento guarda únicamente la ruta local del comprobante. En web, no se utiliza la ruta nativa de Expo FileSystem y el comprobante queda sujeto a las capacidades del navegador.

### Permisos

La configuración de Expo incluye el permiso de cámara solicitado por el proyecto:

```text
Bolsillo PY necesita acceso a la cámara para fotografiar comprobantes.
```

Si el usuario rechaza el permiso, la aplicación informa que no puede continuar con la captura.

### Ciclo de vida del comprobante

- Se copia al almacenamiento privado al adjuntarlo.
- Se muestra en el historial.
- Se elimina al eliminar el movimiento.
- Se elimina al limpiar todos los datos financieros.

No se sube automáticamente al backend ni se incluye en el payload de sincronización.

---

## Scripts disponibles

| Comando | Acción |
|---|---|
| `npm start` | Inicia Metro y el menú de Expo. |
| `npm run android` | Inicia en Android o abre el emulador disponible. |
| `npm run ios` | Inicia en iOS o abre el simulador disponible en macOS. |
| `npm run web` | Inicia la versión web. |
| `npm run lint` | Ejecuta ESLint sobre `src`. |

Para compilar manualmente una exportación web:

```bash
npx expo export --platform web --output-dir dist
```

Para limpiar caché si hay problemas de Metro:

```bash
npx expo start --clear
```

---

## Generación de builds

Para una aplicación que use módulos nativos como cámara o SecureStore, puede requerirse un development build o un build de producción.

Para generar una app local de desarrollo:

```bash
npx expo run:android
npx expo run:ios
```

Para builds gestionados mediante EAS:

```bash
npx eas-cli login
npx eas-cli build --platform android
npx eas-cli build --platform ios
npx eas-cli build --platform all
```

Antes de generar una build:

- Confirmar la configuración de `app.json`.
- Instalar las dependencias compatibles con Expo SDK 58.
- Configurar permisos nativos si la plataforma los requiere.
- Configurar `EXPO_PUBLIC_API_URL` en el entorno de EAS si se utilizará backend.

No modificar manualmente carpetas nativas generadas. El proyecto utiliza Continuous Native Generation y debe configurarse principalmente desde `app.json` y plugins Expo.

---

## Pruebas y validación

El proyecto usa ESLint para validación básica.

Ejecutar:

```bash
npm run lint
```

Se recomienda además exportar el proyecto web para comprobar el bundle:

```bash
npx expo export --platform web --output-dir dist
```

### Lista de comprobación manual

- Crear la contraseña inicial.
- Confirmar que no puede continuar con datos incorrectos.
- Ingresar con la contraseña correcta.
- Reiniciar la aplicación y comprobar que pide contraseña.
- Enviar la app al segundo plano y volver.
- Cambiar a otra aplicación y volver.
- Cerrar sesión manualmente.
- Restablecer la contraseña y confirmar que los movimientos permanecen.
- Crear efectivo, caja y tarjeta.
- Registrar ingreso y gasto.
- Comprobar saldos.
- Eliminar movimiento y verificar reversión.
- Crear y eliminar categorías.
- Adjuntar comprobante.
- Eliminar comprobante junto con el movimiento.
- Activar y desactivar el servidor backend.

---

## Solución de problemas

### La aplicación no pide contraseña

- Verificar que `AuthProvider` envuelva `AppNavigator`.
- Ejecutar `npx expo start --clear`.
- Confirmar que no se esté usando datos web antiguos.
- Revisar que no haya un error al cargar SecureStore.

### Android no puede conectar al backend

- `10.0.2.2` solo sirve desde el emulador Android estándar.
- En teléfono físico se debe usar la IP del equipo anfitrión.
- El servidor debe escuchar en `0.0.0.0`.
- El firewall debe permitir el puerto.
- Reiniciar Expo después de cambiar `EXPO_PUBLIC_API_URL`.

### La cámara no abre

- Probar en un dispositivo físico o emulador con cámara.
- Revisar permisos en Ajustes.
- Regenerar el build si se instaló o cambió el plugin de cámara.
- En Expo Go, comprobar compatibilidad con la versión instalada.

### Los datos no aparecen

- Esperar a que finalice la carga inicial.
- Revisar errores de consola de AsyncStorage.
- Confirmar que no se ejecutó una limpieza general.
- Web: comprobar el almacenamiento del dominio y modo de navegador.

### Metro usa una dependencia incompatible

Instalar módulos nativos con Expo en lugar de agregar versiones manuales:

```bash
npx expo install nombre-del-paquete
```

Para corregir dependencias incompatibles:

```bash
npx expo install --fix
```

---

## Privacidad y seguridad

### Contraseña

- Android e iOS utilizan SecureStore.
- Web utiliza AsyncStorage porque SecureStore no es viable como almacén cifrado estándar en todos los navegadores.
- La contraseña no se muestra después de configurarse.
- El restablecimiento es local y no requiere una identidad remota.

### Datos financieros

- Cuentas, movimientos y categorías pueden estar almacenados sin cifrado en AsyncStorage.
- Los logos no se persisten como URI dentro de las cuentas; se resuelven por entidad al cargar.
- Las rutas de comprobantes pueden quedar almacenadas junto con los movimientos.
- Los datos no se cifran como grupo completo mediante una clave financiera.

No se recomienda guardar en campos libres:

- PINs bancarios.
- CVV.
- Números completos de tarjeta.
- Claves de internet banking.
- Documentos personales completos.

---

## Limitaciones conocidas

- No existe sincronización automática por eventos ni un servidor obligatorio.
- El restablecimiento no ofrece una recuperación segura basada en identidad.
- La aplicación no autentica al usuario mediante cuentas remotas.
- AsyncStorage no cifra datos financieros completos.
- SecureStore no protege una aplicación comprometida a nivel operativo.
- No existe copia de seguridad remota.
- No existe exportación de datos desde la interfaz.
- Los datos pueden perderse si se desinstala o limpia el almacenamiento de la aplicación.
- El balance no contempla límites de crédito como deuda aparte.
- La edición de productos o movimientos aún puede no estar implementada.
- Las funciones backend pueden no tener interfaz visible en todas las pantallas.

---

## Estado del proyecto

El proyecto incluye:

- Navegación por pestañas.
- Inicio de sesión local con bloqueo automático.
- Restablecimiento local de contraseña.
- Administración de cuentas.
- Registro de ingresos y gastos.
- Persistencia local.
- Categorías personalizadas.
- Comprobantes locales.
- Estadísticas.
- Integración HTTP opcional.
- Configuración Expo SDK 58.

La aplicación está preparada para desarrollo y pruebas locales. Para producción se debe evaluar un mecanismo de autenticación remoto, cifrado adicional, exportación/importación y estrategia de respaldo antes de almacenar información financiera sensible.
