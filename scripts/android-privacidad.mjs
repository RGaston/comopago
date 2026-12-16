// Desactiva la copia automática de Android, para que los datos no salgan del teléfono
// (es lo que promete la política de privacidad). La plantilla de Capacitor la trae activada.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const MAIN = 'android/app/src/main';
const MANIFEST = `${MAIN}/AndroidManifest.xml`;
const xml = readFileSync(MANIFEST, 'utf8');
const listo = xml
  .replace(/\s+android:(allowBackup|fullBackupContent|dataExtractionRules)="[^"]*"/g, '')
  .replace(/<application\b/, `<application
        android:allowBackup="false"
        android:fullBackupContent="false"
        android:dataExtractionRules="@xml/data_extraction_rules"`);
if (!listo.includes('android:allowBackup="false"')) throw new Error('No se pudo desactivar la copia automática en AndroidManifest.xml');
writeFileSync(MANIFEST, listo);

// Android 12 o más: tampoco a la nube ni al pasar los datos a otro teléfono.
const excluir = ['root', 'file', 'database', 'sharedpref', 'external'].map(d => `        <exclude domain="${d}" path="." />`).join('\n');
mkdirSync(`${MAIN}/res/xml`, { recursive: true });
writeFileSync(`${MAIN}/res/xml/data_extraction_rules.xml`, `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
${excluir}
    </cloud-backup>
    <device-transfer>
${excluir}
    </device-transfer>
</data-extraction-rules>
`);
console.log('Copia automática de Android desactivada');
