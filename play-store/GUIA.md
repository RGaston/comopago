# Cómo publicar ¿Cómo Pago? en Google Play

Todo lo técnico ya está listo: la app apunta a Android 16 (API 36), como exige Google Play desde agosto de 2026, y GitHub arma el archivo firmado `ComoPago.aab`. Lo que falta son pasos que solo podés hacer vos, con tu cuenta.

**Tiempo total:** 1 a 2 horas de trámites, más **14 días** de prueba cerrada obligatoria si la cuenta de desarrollador es personal y nueva.

---

## Paso 1 · Cargar la clave de firma en GitHub (5 min)

La clave de subida (`upload-keystore.jks`) y su contraseña te llegaron por el chat. **Guardalas en un lugar seguro y no las compartas.** Si las perdés, se pueden reemplazar desde Play Console, pero es un trámite con Google.

1. Entrá a https://github.com/RGaston/comopago/settings/secrets/actions
2. Tocá **New repository secret** y creá estos dos:

| Name | Secret (valor) |
|---|---|
| `UPLOAD_KEYSTORE` | todo el contenido del archivo `UPLOAD_KEYSTORE.txt` |
| `UPLOAD_KEYSTORE_PASSWORD` | el contenido de `UPLOAD_KEYSTORE_PASSWORD.txt` |

3. Entrá a https://github.com/RGaston/comopago/actions/workflows/build.yml, tocá **Run workflow** y después **Run workflow** otra vez.
4. Cuando termine (unos 5 minutos, con tilde verde), entrá a esa ejecución y abajo, en **Artifacts**, descargá **ComoPago-android**. Adentro está `ComoPago.aab`: ese es el archivo que se sube a Google Play.

Desde ese momento, la APK de *Releases* también sale firmada con esta clave.

## Paso 2 · Crear la cuenta de desarrollador (una vez)

1. Entrá a https://play.google.com/console/signup con tu cuenta de Google.
2. Elegí **Cuenta personal**.
3. Pagá el registro único de **USD 25**.
4. Verificá tu identidad con documento, como te pida Google. Puede tardar unos días.

## Paso 3 · Crear la app en Play Console

**Crear app**:
- Nombre: `¿Cómo Pago? Pagar en Brasil`
- Idioma predeterminado: Español (Latinoamérica)
- App o juego: **App**
- Gratis o pagada: **Gratis**
- Aceptá las declaraciones.

## Paso 4 · Completar «Configurar tu app» (Panel)

Respuestas para cada formulario:

| Formulario | Respuesta |
|---|---|
| **Política de privacidad** | `https://rgaston.github.io/comopago/privacidad.html` |
| **Acceso a la app** | Toda la funcionalidad está disponible sin restricciones (no hay login). |
| **Anuncios** | No, mi app no contiene anuncios. |
| **Clasificación del contenido** | Email tuyo → Categoría: **Todas las demás categorías de apps** (utilidad). Respondé **No** a todo (violencia, sexo, drogas, apuestas, interacción entre usuarios, compras, ubicación). Resultado esperado: apto para todo público. |
| **Público objetivo** | **18 años o más**. No está dirigida a niños. |
| **Apps de noticias** | No. |
| **Seguridad de los datos** | ¿Recopila o comparte datos de usuario? **No**. Los datos se procesan solo en el dispositivo y no se envían a ningún servidor. |
| **Apps gubernamentales** | No. |
| **Funciones financieras** | **Mi app no ofrece ninguna de estas funciones financieras**. Solo muestra información y cálculos; no mueve dinero, no da préstamos ni es una billetera. |
| **Salud** | Mi app no tiene funciones de salud. |
| **Categoría y datos de contacto** | Categoría **Viajes y guías**, tu email y el sitio web `https://rgaston.github.io/comopago/`. |
| **Ficha de Play Store** | Textos e imágenes de `ficha.md` y la carpeta `graficos`. |

## Paso 5 · Prueba cerrada (obligatoria en cuentas personales nuevas)

Google exige que las cuentas personales creadas después del 13/11/2023 hagan una **prueba cerrada con al menos 12 personas durante 14 días seguidos** antes de publicar para todos.

1. **Prueba y publicación → Pruebas → Prueba cerrada → Crear pista** (por ejemplo, «Amigos»).
2. En **Verificadores**, creá una lista de emails con al menos **12 cuentas de Google** de amigos y familiares. Conviene sumar 14 o 15, por si alguien se baja: si quedan menos de 12, el conteo de 14 días vuelve a empezar.
3. **Crear versión** → aceptá **Firma de apps de Play** (Google guarda la clave final; la tuya es solo para subir) → subí `ComoPago.aab` → nota de la versión: «Primera versión».
4. **Revisar versión → Iniciar lanzamiento**. Google la revisa, normalmente en 1 a 7 días.
5. Copiá el **link para unirse** y mandáselo a los verificadores. Cada uno tiene que aceptar la invitación e instalar la app desde ese link. Pediles que la usen algunas veces durante esos 14 días.

## Paso 6 · Pedir acceso a producción y publicar

1. Pasados los 14 días, en el **Panel** aparece **Solicitar acceso a producción**. Respondé las preguntas sobre la prueba: cuántos la usaron, qué comentarios hubo, qué cambiaste.
2. Cuando Google lo apruebe, entrá a **Producción → Crear versión**, subí el `.aab` más reciente y elegí **países**: Argentina, y si querés, Brasil, Uruguay, Paraguay y Chile.
3. **Iniciar lanzamiento a producción**. La revisión suele tardar de unos días a una semana.

## Para las próximas actualizaciones

1. Cualquier cambio que se suba a GitHub arma solo un `.aab` nuevo, con un número de versión más alto.
2. En Play Console: **Producción → Crear versión →** subís el `.aab` nuevo → Lanzar.

## Antes de empezar, tené en cuenta

- **Cambió el identificador de la app** (`ar.rgaston.comopago`). Este identificador no se puede cambiar después de publicar. La APK que tenés instalada usaba otro, así que **desinstalala** antes de instalar la versión nueva o la de Play Store. Vas a tener que volver a cargar tus medios de pago.
- **La APK de prueba** que se baja de GitHub no se puede instalar encima de la versión de Play Store, porque las firma otra clave. Una vez publicada, usá solo la de Play Store.
- **Las capturas** de la ficha muestran personas de ejemplo y cotizaciones del 15/12/2026. Si querés, podés reemplazarlas por capturas tuyas.
