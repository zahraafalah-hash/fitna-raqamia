// الشهادات محفوظة مشفّرة، ومفتاح فتح كل شهادة موجود في رابطها فقط (بعد علامة #)
const SITE = 'https://zahraafalah-hash.github.io/fitna-raqamia/';

const fromB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

// يقرأ «رقم.مفتاح» ويعيد محتوى الملف بعد فك تشفيره
async function decryptFile(ref) {
  const [, file, key] = /^([0-9a-f]{12})\.([\w-]{22})$/.exec(ref) || [];
  if (!file) throw new Error('bad link');
  const res = await fetch(`c/${file}.bin`);
  if (!res.ok) throw new Error('not found');
  const buf = new Uint8Array(await res.arrayBuffer());
  const k = await crypto.subtle.importKey('raw', fromB64(key), 'AES-GCM', false, ['decrypt']);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12)));
}

// بيانات الشهادة وصورتها وملف PDF
function readCertificate(plain) {
  const n = new DataView(plain.buffer).getUint32(0);
  const meta = JSON.parse(new TextDecoder().decode(plain.slice(4, 4 + n)));
  return {
    ...meta,
    image: new Blob([plain.slice(4 + n, 4 + n + meta.jpg)], { type: 'image/jpeg' }),
    pdf: new Blob([plain.slice(4 + n + meta.jpg)], { type: 'application/pdf' }),
  };
}

// يفتح رابط شهادة واحدة أو رابط رسالة فيه قائمة شهادات، ويعيد الشهادات دائماً كقائمة
async function openCertificates(ref) {
  const plain = await decryptFile(ref);
  if (plain[0] !== 0x5b) return [readCertificate(plain)]; // قائمة الرسالة تبدأ بـ [
  const refs = JSON.parse(new TextDecoder().decode(plain));
  return Promise.all(refs.map(async r => readCertificate(await decryptFile(r))));
}
