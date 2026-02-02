import crypto from "crypto";

export class AesGcmEncryption {
  constructor(key) {
    if (!Buffer.isBuffer(key) || key.length !== 32) {
      throw new Error("AES-256-GCM requires 32 byte key");
    }
    this.key = key;
  }

  async encrypt(plain) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", this.key, iv);
    const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return { ciphertext: Buffer.concat([ciphertext, authTag]).toString("base64"), iv: iv.toString("base64") };
  }

  async decrypt(ciphertext, iv) {
    const ivBuf = Buffer.from(iv, "base64");
    const payload = Buffer.from(ciphertext, "base64");
    const authTag = payload.slice(payload.length - 16);
    const data = payload.slice(0, payload.length - 16);
    const decipher = crypto.createDecipheriv("aes-256-gcm", this.key, ivBuf);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return decrypted.toString("utf8");
  }
}
