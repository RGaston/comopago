# ¿Cómo Pago? · Con qué conviene pagar en Brasil

Ponés el precio en reales y la app te dice con cuál de **tus** medios de pago (Pix desde cada app, tarjetas de crédito o débito, efectivo) te sale más barato, con cotizaciones en vivo. Sirve para varias personas a la vez (por ejemplo, vos y quien viaja con vos).

- **Página de la app:** https://grat.com.ar/comopago/ · **Política de privacidad:** https://grat.com.ar/comopago/privacidad/
- **Versión web:** https://rgaston.github.io/comopago/ (en Android/Chrome también se puede «Agregar a la pantalla principal»)
- **App Android (APK):** https://github.com/RGaston/comopago/releases/latest/download/ComoPago.apk

Una app de [GRAT](https://grat.com.ar) · contacto@grat.com.ar

## Cómo calcula

| Medio | Cómo se calcula el costo en pesos |
|---|---|
| Tarjeta (crédito o débito) en pesos | Real → dólar al cambio de mercado + recargo de la red, cobrado al dólar tarjeta |
| Tarjeta pagada con dólares / débito en cuenta en dólares | Igual, pero cada dólar se valúa al MEP (ajustable) |
| Pix con Cocos, Belo, Lemon, AstroPay, Takenos, Wallbit, El Dorado, Fiwind | Cotización en vivo del dólar digital (USDT) de esa app → reales, más un % de conversión |
| Pix con Mercado Pago, Prex u otra app | Estimado (no publican su tasa). Se puede cargar la tasa real que muestra la app |
| Efectivo | Dólares al blue o pesos, con la pérdida típica de una casa de cambio en Brasil |

Fuentes: [DolarApi](https://dolarapi.com), [ExchangeRate-API](https://www.exchangerate-api.com) y [CriptoYa](https://criptoya.com). No es asesoramiento financiero.

## Estructura

- `www/`: la app (HTML, CSS y JS sin dependencias). Es la misma para la web y para Android.
- `capacitor.config.json`: empaqueta `www/` como app Android con Capacitor.
- `.github/workflows/build.yml`: en cada cambio publica la web en GitHub Pages y compila la APK, que sube a *Releases*.
- `android-signing.keystore.b64`: clave de las versiones de prueba (cuando no hay clave de Play Store cargada).

## Probar en la compu

```
npm install
npm run icons
npm run serve   # http://localhost:8080
```

## Google Play

Todo lo necesario para publicar está en [`play-store/`](play-store/):

- [`GUIA.md`](play-store/GUIA.md): pasos y respuestas para cada formulario de Play Console.
- [`ficha.md`](play-store/ficha.md): textos de la ficha.
- [`graficos/`](play-store/graficos/): ícono, gráfico destacado y capturas.

La app firmada para Play Store (`ComoPago.aab`) se compila sola cuando el repositorio tiene los secretos `UPLOAD_KEYSTORE` y `UPLOAD_KEYSTORE_PASSWORD`. La clave de subida nunca se guarda en el código.
