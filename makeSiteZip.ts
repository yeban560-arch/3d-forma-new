/**
 * Сборка готового ZIP-архива прямо в браузере — без серверных файлов.
 * Работает везде: и на хостинге, и в предпросмотре, где отдаётся только один index.html.
 *
 * Внутри архива лежит чистый production-файл index.html (исходный HTML до рендера React),
 * потому что сборка у нас vite-plugin-singlefile — весь сайт уже внутри одного файла.
 */
const CLEAN_INITIAL_HTML =
  typeof document !== 'undefined'
    ? `<!doctype html>\n${document.documentElement.outerHTML}`
    : '';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

class ByteWriter {
  private chunks: number[] = [];

  u16(value: number): void {
    this.chunks.push(value & 0xff, (value >>> 8) & 0xff);
  }

  u32(value: number): void {
    this.chunks.push(
      value & 0xff,
      (value >>> 8) & 0xff,
      (value >>> 16) & 0xff,
      (value >>> 24) & 0xff,
    );
  }

  bytes(data: Uint8Array): void {
    for (let i = 0; i < data.length; i += 1) this.chunks.push(data[i]);
  }

  toUint8(): Uint8Array {
    return new Uint8Array(this.chunks);
  }
}

export function downloadSiteZip(): void {
  const encoder = new TextEncoder();
  // BOM в начале txt — чтобы Блокнот на Windows сразу правильно показал русские буквы.
  const readmeText =
    'КАК ПОСТАВИТЬ ЭТОТ САЙТ НА ХОСТИНГ (3 ШАГА)\r\n\r\n' +
    '1. Зайдите в панель вашего хостинга -> Менеджер файлов -> откройте папку public_html (или www).\r\n' +
    '2. Загрузите файл index.html из этого архива. Если там уже есть пустой index.html от хостинга - замените его нашим. ' +
    '(Если лежит заглушка index.php - удалите её.)\r\n' +
    '3. Откройте ваш домен в браузере. Сайт работает сразу: ничего устанавливать на хостинг не нужно.\r\n\r\n' +
    'Шрифты и все 3D-дома уже внутри одного файла index.html.\r\n';

  const files = [
    { name: 'index.html', data: encoder.encode(CLEAN_INITIAL_HTML) },
    { name: 'README.txt', data: Uint8Array.from([0xef, 0xbb, 0xbf, ...encoder.encode(readmeText)]) },
  ];

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  const offsets: number[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    offsets.push(offset);

    const local = new ByteWriter();
    local.u32(0x04034b50); // сигнатура локального заголовка
    local.u16(20);
    local.u16(0);
    local.u16(0); // метод 0 = STORED (без сжатия — работает у 100% архиваторов)
    local.u16(0);
    local.u16(33); // дата 1980-01-01 в формате MS-DOS
    local.u32(crc);
    local.u32(file.data.length);
    local.u32(file.data.length);
    local.u16(nameBytes.length);
    local.u16(0);
    local.bytes(nameBytes);
    const localHeader = local.toUint8();
    localParts.push(localHeader, file.data);
    offset += localHeader.length + file.data.length;
  }

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const nameBytes = encoder.encode(file.name);
    const central = new ByteWriter();
    central.u32(0x02014b50);
    central.u16(20);
    central.u16(20);
    central.u16(0);
    central.u16(0);
    central.u16(0);
    central.u16(33);
    central.u32(crc32(file.data));
    central.u32(file.data.length);
    central.u32(file.data.length);
    central.u16(nameBytes.length);
    central.u16(0);
    central.u16(0);
    central.u16(0);
    central.u16(0);
    central.u32(0);
    central.u32(offsets[i]);
    central.bytes(nameBytes);
    centralParts.push(central.toUint8());
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const end = new ByteWriter();
  end.u32(0x06054b50);
  end.u16(0);
  end.u16(0);
  end.u16(files.length);
  end.u16(files.length);
  end.u32(centralSize);
  end.u32(offset); // смещение начала центрального каталога
  end.u16(0);

  const blob = new Blob([...localParts, ...centralParts, end.toUint8()] as BlobPart[], {
    type: 'application/zip',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'forma-site.zip';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}
