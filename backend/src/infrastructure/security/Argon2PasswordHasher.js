import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCb);
const SCRYPT_PREFIX = "te-scrypt";
const KEY_LEN = 64;
const SCRYPT_OPTS = { N: 1 << 14, r: 8, p: 1 };

export class Argon2PasswordHasher {
  async hash(password) {
    const salt = randomBytes(16);
    const derived = await scrypt(password, salt, KEY_LEN, SCRYPT_OPTS);
    return `${SCRYPT_PREFIX}:${salt.toString("hex")}:${derived.toString("hex")}`;
  }

  async verify(hash, password) {
    if (hash?.startsWith(`${SCRYPT_PREFIX}:`)) {
      const [, saltHex, keyHex] = hash.split(":");
      if (!saltHex || !keyHex) return false;
      const salt = Buffer.from(saltHex, "hex");
      const expected = Buffer.from(keyHex, "hex");
      const derived = await scrypt(password, salt, expected.length, SCRYPT_OPTS);
      return timingSafeEqual(expected, derived);
    }

    // Legacy argon2 hashes are not supported in this environment.
    return false;
  }
}
