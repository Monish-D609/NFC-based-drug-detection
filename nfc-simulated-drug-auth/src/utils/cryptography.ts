import { generateKeyPairSync, publicEncrypt, privateDecrypt, createHash } from 'crypto';
import { randomBytes } from 'crypto';

// Function to generate RSA key pair
export const generateKeyPair = () => {
    const { publicKey, privateKey } = generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });
    return { publicKey, privateKey };
};

// Function to create a SHA256 hash
export const createHashSHA256 = (data: string) => {
    return createHash('sha256').update(data).digest('hex');
};

// Function to encrypt data using public key
export const encryptData = (data: string, publicKey: string) => {
    const buffer = Buffer.from(data);
    return publicEncrypt(publicKey, buffer).toString('base64');
};

// Function to decrypt data using private key
export const decryptData = (encryptedData: string, privateKey: string) => {
    const buffer = Buffer.from(encryptedData, 'base64');
    return privateDecrypt(privateKey, buffer).toString('utf8');
};

// Function to generate a random challenge string
export const generateChallenge = (length: number = 16) => {
    return randomBytes(length).toString('hex');
};