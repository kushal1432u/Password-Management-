import CryptoJS from "crypto-js";

const VAULT_SECRET = process.env.VAULT_ENCRYPTION_KEY || "default-vault-secret-change-in-production";

export function encryptVaultItem(plain: string): string {
  return CryptoJS.AES.encrypt(plain, VAULT_SECRET).toString();
}

export function decryptVaultItem(cipher: string): string {
  const bytes = CryptoJS.AES.decrypt(cipher, VAULT_SECRET);
  return bytes.toString(CryptoJS.enc.Utf8) || "";
}

export function encryptPassword(password: string): string {
  return encryptVaultItem(password);
}

export function decryptPassword(encrypted: string): string {
  return decryptVaultItem(encrypted);
}
