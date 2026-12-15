# ¿Cómo Pago? · Con qué conviene pagar en Brasil

Ponés el precio en reales y la app te dice con cuál de **tus** medios de pago (Pix desde cada app, tarjetas de crédito o débito, efectivo) te sale más barato, con cotizaciones en vivo. Sirve para varias personas a la vez (por ejemplo, vos y quien viaja con vos).

- **Versión web:** https://rgaston.github.io/comopago/ (en Android/Chrome también se puede «Agregar a la pantalla principal»)
- **App Android (APK):** https://github.com/RGaston/comopago/releases/latest/download/ComoPago.apk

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
- `android-signing.keystore.b64`: clave de firma fija para que las actualizaciones se instalen encima de la anterior. Es solo para uso personal; para publicar en Google Play hay que usar una clave privada propia.

## Probar en la compu

```
npm install
npm run icons
npm run serve   # http://localhost:8080
```
