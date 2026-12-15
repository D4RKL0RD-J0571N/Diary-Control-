/**
 * Verified Blob downloaders for the portable ZIP and single-file HTML bundles.
 * Uses fetch(..., { cache: 'no-store' }) instead of navigation <a> links so the
 * PWA service worker or SPA fallback can never substitute index.html for a .zip,
 * validates binary ZIP magic bytes (PK\x03\x04), and extracts the single-file HTML
 * straight from the binary ZIP when DecompressionStream is available so HTML-rewriting
 * preview proxies cannot inject scripts into the offline portable file.
 */

const PORTABLE_HTML_NAME = 'Control_Diario_ALMACEMA_Portable.html';
const PORTABLE_ZIP_NAME = 'ALMACEMA_Control_Diario_Portable.zip';

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function fetchVerifiedPortableZipBuffer(): Promise<ArrayBuffer> {
  const res = await fetch(
    `/portable/${PORTABLE_ZIP_NAME}?t=${Date.now()}`,
    { cache: 'no-store', credentials: 'same-origin' }
  );
  if (!res.ok) {
    throw new Error(
      `No se pudo descargar el paquete ZIP (HTTP ${res.status}). Recarga la página e inténtalo de nuevo.`
    );
  }
  const buffer = await res.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Verify standard ZIP local file header signature: 50 4B 03 04 ("PK\x03\x04")
  const isValidZip =
    bytes.length > 1000 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (!isValidZip) {
    throw new Error(
      'La descarga fue interceptada por una versión en caché del navegador. Recarga con Ctrl+F5 e inténtalo de nuevo.'
    );
  }

  return buffer;
}

async function extractEntryFromZip(
  buffer: ArrayBuffer,
  entryName: string
): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (PK\x05\x06) scanning backwards from tail
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65_557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Estructura ZIP inválida (EOCD no encontrado).');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let idx = 0; idx < totalEntries; idx++) {
    if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) {
      break;
    }
    const compressionMethod = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (name !== entryName) {
      continue;
    }

    if (
      localHeaderOffset + 30 > bytes.length ||
      view.getUint32(localHeaderOffset, true) !== 0x04034b50
    ) {
      throw new Error('Encabezado local del archivo HTML inválido en el ZIP.');
    }

    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressedSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      return decoder.decode(compressedSlice);
    }
    if (compressionMethod === 8) {
      const DecompCtor = (
        globalThis as unknown as {
          DecompressionStream?: new (format: string) => ReadableWritablePair<
            Uint8Array,
            Uint8Array
          >;
        }
      ).DecompressionStream;
      if (!DecompCtor) {
        throw new Error('DecompressionStream no disponible');
      }
      const stream = new Blob([compressedSlice])
        .stream()
        .pipeThrough(new DecompCtor('deflate-raw'));
      return await new Response(stream).text();
    }

    throw new Error(`Método de compresión ZIP no soportado (${compressionMethod}).`);
  }

  throw new Error(`No se encontró ${entryName} dentro del paquete ZIP.`);
}

function assertCompiledPortableHtml(text: string): void {
  // Ensure we received the actual self-contained single-file bundle (>200KB) and not dev index.html.
  // Construct the pattern dynamically so the compiled single-file JS bundle never self-matches.
  const devEntryScriptRegex = new RegExp(
    '<script[^>]+src=["\']/src/' + 'main\\.tsx["\']',
    'i'
  );
  if (
    text.length < 200_000 ||
    devEntryScriptRegex.test(text) ||
    !/<!doctype\s+html>/i.test(text.slice(0, 200))
  ) {
    throw new Error(
      'El archivo recibido no es el paquete compilado. Recarga con Ctrl+F5 e inténtalo de nuevo.'
    );
  }
}

export async function downloadVerifiedPortableZip(): Promise<void> {
  const buffer = await fetchVerifiedPortableZipBuffer();
  const blob = new Blob([buffer], { type: 'application/zip' });
  triggerBlobDownload(blob, PORTABLE_ZIP_NAME);
}

export async function downloadVerifiedPortableHtml(): Promise<void> {
  let htmlText: string | null = null;

  // Prefer extracting the untouched HTML directly from the binary ZIP package so
  // HTTP/preview proxies that rewrite text/html responses cannot corrupt it.
  if (typeof (globalThis as unknown as { DecompressionStream?: unknown }).DecompressionStream === 'function') {
    try {
      const zipBuffer = await fetchVerifiedPortableZipBuffer();
      htmlText = await extractEntryFromZip(zipBuffer, PORTABLE_HTML_NAME);
    } catch {
      htmlText = null;
    }
  }

  if (!htmlText) {
    const res = await fetch(
      `/portable/${PORTABLE_HTML_NAME}?t=${Date.now()}`,
      { cache: 'no-store', credentials: 'same-origin' }
    );
    if (!res.ok) {
      throw new Error(
        `No se pudo descargar el archivo portable HTML (HTTP ${res.status}).`
      );
    }
    htmlText = await res.text();
  }

  assertCompiledPortableHtml(htmlText);
  const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, PORTABLE_HTML_NAME);
}
