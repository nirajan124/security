import speakeasy from "speakeasy";

export class SpeakeasyMfaService {
  async generateSecret(label) {
    const secret = speakeasy.generateSecret({
      name: `Tour Explor (${label})`,
      length: 20,
    });
    return { secret: secret.base32, otpauthUrl: secret.otpauth_url ?? "" };
  }

  async verify(token, secret) {
    return speakeasy.totp.verify({
      token,
      secret,
      encoding: "base32",
      window: 1,
    });
  }
}
