import CryptoJS from "crypto-js";

/* ===========================================================
   1. TOKENIZAR CON AES-256 (AES CBC con padding PKCS7)
   =========================================================== */
export function tokenizeAES256(plainText, key) {
  const keyBytes = CryptoJS.enc.Utf8.parse(key);
  const ivBytes = CryptoJS.lib.WordArray.random(16);

  const encrypted = CryptoJS.AES.encrypt(plainText, keyBytes, {
    iv: ivBytes,
    padding: CryptoJS.pad.Pkcs7,
    mode: CryptoJS.mode.CBC,
  });

  return {
    token: encrypted.ciphertext.toString(CryptoJS.enc.Hex),
    iv: ivBytes.toString(CryptoJS.enc.Hex)
  };
}

/* ===========================================================
   2. CIFRADO LUCIFER 
   =========================================================== */

function feistelRound(left, right, keyPart) {
  const f = (right ^ keyPart) >>> 0;
  const newLeft = right;
  const newRight = (left ^ f) >>> 0;
  return [newLeft, newRight];
}

export function encryptLucifer(hexString, key) {
  // Convertir token hex a número
  let block = parseInt(hexString.substring(0, 8), 16) >>> 0;
  let block2 = parseInt(hexString.substring(8, 16), 16) >>> 0;

  let left = block;
  let right = block2;

  // Generar subclaves
  const subKeys = [];
  for (let i = 0; i < 16; i++) {
    subKeys.push((key.charCodeAt(i % key.length) * (i + 1)) >>> 0);
  }

  // 16 rondas
  for (let i = 0; i < 16; i++) {
    [left, right] = feistelRound(left, right, subKeys[i]);
  }

  return (
    left.toString(16).padStart(8, "0") +
    right.toString(16).padStart(8, "0")
  );
}

/* ===========================================================
   3. PROCESO COMPLETO
   =========================================================== */

export function processPassword(password) {
  const AES_KEY = "12345678901234567890123456789012"; // 32 chars
  const LUCIFER_KEY = "lucifer-key-demo";

  // TOKENIZAR PRIMERO (AES-256)
  const { token, iv } = tokenizeAES256(password, AES_KEY);

  // CIFRAR EL TOKEN CON LUCIFER
  const luciferEncrypted = encryptLucifer(token, LUCIFER_KEY);

  return {
    aes_token: token,
    aes_iv: iv,
    final_encrypted: luciferEncrypted
  };
}
