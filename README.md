# Understanding TypeScript

Ejercicios del curso Understanding TypeScript de Maximilian Schwarzmüller (crédito conservado del proyecto original). Incluye tipos básicos, funciones, objetos, arrays, enums y uniones.

## Desarrollo local

Requiere Node.js 22 o superior. La versión del compilador está fijada en el manifiesto y en el archivo de bloqueo.

```bash
npm ci
npm test
npm start
```

Abre http://127.0.0.1:3000 y la consola de desarrollo del navegador para ver las salidas de las cinco lecciones. `npm start` compila todo antes de arrancar; el servidor integrado solo escucha en loopback y sirve la página y los cinco scripts generados. No dispone de recarga automática: tras editar una lección, vuelve a ejecutar `npm run build` y recarga el navegador. También puedes abrir `index.html` directamente después de compilar.

`npm run build` comprueba tipos en modo estricto y no emite JavaScript si hay errores. La salida queda en `dist/` y no se versiona.

El ejemplo de uniones respeta la conversión solicitada: `as-number` suma números finitos, mientras `as-text` concatena texto. Las pruebas verifican los ejemplos compilados, conversiones, salidas y el servidor local. Son ejercicios didácticos, no una aplicación de producción.
