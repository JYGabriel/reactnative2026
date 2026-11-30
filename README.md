# React Native 2026

Repositorio de prácticas, laboratorios y proyecto integrador desarrollados durante el curso avanzado de React Native con Expo. El contenido está organizado por clases y capítulos para facilitar el seguimiento progresivo de los temas.

## Contenido

- [Objetivo del repositorio](#objetivo-del-repositorio)
- [Tecnologías principales](#tecnologías-principales)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Proyectos incluidos](#proyectos-incluidos)
- [Requisitos previos](#requisitos-previos)
- [Cómo ejecutar un proyecto](#cómo-ejecutar-un-proyecto)
- [Configuración de Android](#configuración-de-android)
- [Variables de entorno](#variables-de-entorno)
- [Scripts disponibles](#scripts-disponibles)
- [Dependencias utilizadas](#dependencias-utilizadas)
- [Solución de problemas](#solución-de-problemas)
- [Buenas prácticas](#buenas-prácticas)
- [Autor y contribuciones](#autor-y-contribuciones)

## Objetivo del repositorio

Este repositorio reúne ejemplos para aprender a construir aplicaciones móviles con React Native y Expo. Incluye navegación, interfaces reutilizables, estado global, almacenamiento local, cámara, ubicación, permisos del dispositivo, registro de movimientos y estadísticas financieras.

Cada proyecto puede ejecutarse de forma independiente. No hay una aplicación única en la raíz del repositorio.

## Tecnologías principales

- **React 19.3**
- **React Native 0.88.1**
- **Expo SDK 58**
- **React Navigation 7**
- **Expo Router/CLI** para el flujo de ejecución de Expo
- **AsyncStorage** para persistencia local
- **Expo Camera** y **Expo Location** para funcionalidades del dispositivo
- **Expo Linear Gradient** y **SVG** para interfaces gráficas
- **JavaScript**
- **Android Studio o Expo Go** como entorno de ejecución

## Estructura del repositorio

```text
reactnative2026/
├── clases/
│   └── clase1/
│       └── MiPrimeraApp/
├── laboratorio/
│   ├── lab1_cap3/
│   │   └── ExpenseTrackerLibro/
│   ├── lab2_cap4/
│   │   └── ExpenseTrackerLibro/
│   ├── lab2_cap5/
│   │   └── LaboratorioComponentes/
│   └── lab_cap6/
│       └── MiDispositivo/
│           └── MiDispositivo/
├── proyecto_integrador/
│   ├── bolsillo-py/
│   └── mis-finanzas (old)/       # Versión anterior conservada como referencia
└── README.md
```

Las carpetas `node_modules`, `.expo` y otros archivos generados no deben editarse ni versionarse.

## Proyectos incluidos

### MiPrimeraApp

**Ruta:** `clases/clase1/MiPrimeraApp`

Aplicación inicial creada para comprobar el entorno Expo y presentar los fundamentos básicos de React Native.

Incluye:

- Componente raíz `App.js`.
- Uso de `StyleSheet`.
- Ejemplo de `StatusBar`.
- Visualización de texto centrado.
- Primera ejecución en emulador o teléfono.

### ExpenseTracker – Laboratorio del capítulo 3

**Ruta:** `laboratorio/lab1_cap3/ExpenseTrackerLibro`

Primer desarrollo del registro de gastos e ingresos. Presenta la navegación mediante pestañas y una navegación tipo pila para transacciones.

Incluye:

- Navegación con pestañas.
- Pantallas de inicio, estadísticas, activos y transacciones.
- Detalle de una transacción.
- Estructura base de componentes.
- Integración con cámara para adjuntar comprobantes.
- Permisos, navegación y persistencia preparadas para continuar ampliando la aplicación.

### ExpenseTracker – Laboratorio del capítulo 4

**Ruta:** `laboratorio/lab2_cap4/ExpenseTrackerLibro`

Versión más avanzada del control de gastos, con componentes compartidos y registro de información.

Incluye:

- Diseño principal mediante `AppLayout`.
- Navegación por pestañas personalizadas.
- Pantalla de detalle dentro de una pila de navegación.
- Componente `AddAssets` para agregar registros.
- Campos de tipo, nombre, monto, categoría y fecha.
- Captura de comprobante mediante la cámara.
- Eliminación de movimientos y asignación de identificadores.

### Laboratorio de componentes

**Ruta:** `laboratorio/lab2_cap5/LaboratorioComponentes`

Laboratorio enfocado en la reutilización de componentes y en la separación de la interfaz.

Incluye:

- Contexto compartido.
- Componentes reutilizables.
- Pantallas de inicio, activos, transacciones y estadísticas.
- Navegación con pestañas y pila.
- Uso de iconos mediante `@expo/vector-icons`.

### MiDispositivo

**Ruta:** `laboratorio/lab_cap6/MiDispositivo/MiDispositivo`

Aplicación práctica para explorar APIs y capacidades del dispositivo.

Incluye:

- Navegación inferior con tres pestañas.
- Cámara trasera mediante `expo-camera`.
- Solicitud y gestión de permisos de cámara.
- Vista previa y captura de fotografías.
- Apertura de la configuración del dispositivo cuando el permiso fue denegado permanentemente.
- Ubicación GPS mediante `expo-location`.
- Validación del servicio de ubicación y obtención de coordenadas con precisión.
- Persistencia de preferencias con `AsyncStorage`.
- Almacenamiento y recuperación de nombre y ciudad.

### Bolsillo Py – Proyecto integrador

**Ruta:** `proyecto_integrador/bolsillo-py`

Aplicación financiera orientada a Paraguay. Permite registrar cuentas, ingresos y gastos, revisar movimientos y consultar estadísticas locales.

Incluye:

- Pantalla de inicio con saldo total y cuentas registradas.
- Registro de efectivo, cajas de ahorro, cajas básicas y tarjetas de crédito.
- Catálogo de entidades financieras de Paraguay.
- Productos con nombre, alias, color y logotipo.
- Configuración de límite de crédito, fecha de cierre y fecha de vencimiento.
- Registro de ingresos y gastos.
- Categorías base y categorías personalizadas.
- Asociación de movimientos con una cuenta.
- Actualización automática del saldo de las cuentas.
- Lista de movimientos con filtros y eliminación.
- Estadísticas de ingresos, gastos y distribución por categoría.
- Gráfico circular construido con componentes de React Native y SVG.
- Persistencia de cuentas, movimientos y categorías mediante `AsyncStorage`.
- Asesoría financiera opcional consumida desde una API externa.
- Sincronización opcional del estado financiero con un backend.

El identificador de efectivo es `efectivo`, que comienza con saldo cero. Los demás datos se normalizan al cargarse para mantener compatibilidad con registros guardados anteriormente.

## Requisitos previos

Instala las siguientes herramientas antes de ejecutar los proyectos:

1. **Node.js LTS**.
2. **npm** o **Yarn**.
3. **Expo CLI** compatible con Expo SDK 58.
4. **Android Studio** con un emulador configurado, o el teléfono con **Expo Go**.
5. Para iOS, se requiere macOS y un simulador de Xcode.

Comprueba la instalación:

```powershell
node --version
npm --version
git --version
```

La ejecución en Android Emulator, Android físico e iOS puede variar según los módulos nativos utilizados.

## Cómo ejecutar un proyecto

Primero, clona el repositorio y entra en la carpeta del proyecto que deseas probar.

```powershell
git clone https://github.com/JYGabriel/reactnative2026.git
cd reactnative2026
```

Ejemplo para ejecutar `MiPrimeraApp`:

```powershell
cd clases\clase1\MiPrimeraApp
npm install
npm start
```

Después podrás elegir una opción desde la terminal:

- Presiona `a` para abrir Android.
- Presiona `w` para abrir la versión web.
- Presiona `i` para abrir iOS en macOS.
- Escanea el código QR con Expo Go.

También puedes indicar la plataforma directamente:

```powershell
npm run android
npm run ios
npm run web
```

Ejemplo para ejecutar el proyecto integrador:

```powershell
cd proyecto_integrador\bolsillo-py
npm install
npm start
```

Cada proyecto tiene su propio `package.json`, por lo que las dependencias deben instalarse dentro de su carpeta.

## Configuración de Android

Para Android físico:

1. Instala **Expo Go** desde Google Play.
2. Conecta el teléfono y la computadora a la misma red Wi-Fi.
3. Ejecuta `npm start`.
4. Escanea el código QR con Expo Go.

Para el Android Emulator:

1. Instala Android Studio.
2. Crea un dispositivo virtual desde Device Manager.
3. Inicia el emulador.
4. Ejecuta `npm run android`.

Las funciones de cámara y ubicación pueden requerir permisos adicionales según el dispositivo. Al usar Expo Go, estos permisos aparecen la primera vez que se accede a la funcionalidad.

## Variables de entorno

El proyecto `bolsillo-py` permite configurar la URL del backend mediante una variable de Expo:

```powershell
$env:EXPO_PUBLIC_API_URL="http://10.0.2.2:3000"
npm start
```

El valor predeterminado es:

```text
http://10.0.2.2:3000
```

`10.0.2.2` permite acceder a la computadora anfitriona desde el emulador estándar de Android.

Los endpoints utilizados son:

- `POST /api/cda/asesoria`
- `POST /api/finanzas/sync`

Si no existe un backend disponible, las funciones locales de cuentas y movimientos siguen funcionando. La sincronización y la asesoría remotas muestran un error controlado.

## Scripts disponibles

La mayoría de los proyectos expone los siguientes scripts:

| Comando | Descripción |
|---|---|
| `npm start` | Inicia Expo Dev Server |
| `npm run android` | Abre o inicia la aplicación en Android |
| `npm run ios` | Abre o inicia la aplicación en iOS |
| `npm run web` | Ejecuta la aplicación en el navegador |

En proyectos que incluyen configuración de Expo lint también puedes ejecutar:

```powershell
npx expo lint
```

Para verificar posibles incompatibilidades de dependencias:

```powershell
npx expo-doctor
npx expo install --fix
```

## Dependencias utilizadas

Las versiones principales pueden variar ligeramente entre proyectos. Entre las dependencias compartidas se encuentran:

- `expo`
- `expo-status-bar`
- `react`
- `react-native`
- `@react-navigation/native`
- `@react-navigation/native-stack`
- `@react-navigation/bottom-tabs`
- `react-native-safe-area-context`
- `react-native-screens`
- `@expo/vector-icons`

Dependencias específicas:

- `@react-native-async-storage/async-storage`
- `expo-camera`
- `expo-location`
- `expo-linear-gradient`
- `react-native-svg`

Al agregar una dependencia nativa a un proyecto Expo, utiliza preferentemente:

```powershell
npx expo install nombre-del-paquete
```

Este comando selecciona una versión compatible con el SDK instalado.

## Solución de problemas

### El puerto o la aplicación no cargan

Detén Expo y reinicia limpiando la caché:

```powershell
npx expo start -c
```

### Expo muestra paquetes incompatibles

Ejecuta desde la carpeta del proyecto:

```powershell
npx expo-doctor
npx expo install --fix
npm install
```

### Los datos desaparecen

Comprueba que no estés borrando el almacenamiento del dispositivo o usando un modo distinto de Expo. Los datos se guardan mediante `AsyncStorage` y pueden borrarse al desinstalar la aplicación o limpiar sus datos.

### La cámara no abre

- Verifica que el dispositivo tenga permisos concedidos.
- En Android, revisa Ajustes > Aplicaciones > Expo Go > Permisos.
- Reinicia la aplicación después de cambiar los permisos.
- Algunas cámaras no están disponibles en simuladores.

### La ubicación no aparece

- Activa la ubicación del dispositivo.
- Concede permiso de ubicación.
- Habilita ubicación simulada o Google Location Services si utilizas un emulador.
- Comprueba que el emulador tenga una ubicación configurada.

### `bolsillo-py` no se conecta al backend

- Confirma que el servidor esté activo en el puerto 3000.
- Usa `10.0.2.2` para un emulador Android.
- En un teléfono físico, usa la dirección IP local de la computadora.
- Configura `EXPO_PUBLIC_API_URL` antes de iniciar Expo.
- Comprueba que el firewall permita la conexión.

## Buenas prácticas

- Ejecuta los comandos dentro de la carpeta del proyecto correspondiente.
- No confíes en versiones antiguas de documentación de Expo para SDK 58.
- Mantén sincronizados `package.json` y `package-lock.json`.
- Usa componentes pequeños y reutilizables.
- Centraliza el estado compartido en contextos o providers.
- Gestiona siempre los permisos antes de usar cámara o ubicación.
- Valida entradas vacías y números antes de guardar movimientos.
- Conserva datos sensibles fuera del repositorio.
- No subas `node_modules`, carpetas `.expo`, archivos `.env` locales ni artefactos generados.
- Utiliza mensajes de error claros para el usuario y registra detalles técnicos en consola cuando sea necesario.

## Autor y contribuciones

Repositorio creado para el curso avanzado de React Native.

- **Repositorio:** [JYGabriel/reactnative2026](https://github.com/JYGabriel/reactnative2026)
- **Autor:** JYGabriel

Las contribuciones pueden realizarse mediante ramas y pull requests. Antes de enviar cambios:

1. Crea una rama descriptiva.
2. Ejecuta la aplicación afectada.
3. Prueba Android, cámara y ubicación cuando correspondan.
4. Evita modificar simultáneamente varios proyectos independientes.
5. No incluyas dependencias, compilados ni datos personales innecesarios.

