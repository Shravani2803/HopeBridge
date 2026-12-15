const crypto = require("crypto");

const getEncryptionKey = () => {
    const key = process.env.BANK_DETAILS_ENCRYPTION_KEY;

    if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {
        throw new Error("BANK_DETAILS_ENCRYPTION_KEY must be configured as 64 hexadecimal characters");
    }

    return Buffer.from(key, "hex");
};

const encryptAccountNumber = (accountNumber) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
    const encrypted = Buffer.concat([
        cipher.update(accountNumber, "utf8"),
        cipher.final()
    ]);

    return [
        iv.toString("hex"),
        cipher.getAuthTag().toString("hex"),
        encrypted.toString("hex")
    ].join(":");
};

module.exports = { encryptAccountNumber };
