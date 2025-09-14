/**
 * Encryption Utility for End-to-End Encryption
 * 
 * This module provides utilities for implementing end-to-end encryption
 * for messages in the chat application.
 */

const crypto = require('crypto');

/**
 * Generate a new encryption key pair
 * @returns {Object} Object containing public and private keys
 */
const generateKeyPair = () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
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

/**
 * Encrypt a message using the recipient's public key
 * @param {string} message - The message to encrypt
 * @param {string} publicKey - Recipient's public key
 * @returns {string} Base64 encoded encrypted message
 */
const encryptMessage = (message, publicKey) => {
  const buffer = Buffer.from(message, 'utf-8');
  const encrypted = crypto.publicEncrypt(
    {
      key: publicKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING
    },
    buffer
  );
  
  return encrypted.toString('base64');
};

/**
 * Decrypt a message using the recipient's private key
 * @param {string} encryptedMessage - Base64 encoded encrypted message
 * @param {string} privateKey - Recipient's private key
 * @returns {string} Decrypted message
 */
const decryptMessage = (encryptedMessage, privateKey) => {
  const buffer = Buffer.from(encryptedMessage, 'base64');
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING
    },
    buffer
  );
  
  return decrypted.toString('utf-8');
};

/**
 * Generate a symmetric encryption key for group chats
 * @returns {string} Base64 encoded symmetric key
 */
const generateGroupKey = () => {
  return crypto.randomBytes(32).toString('base64');
};

/**
 * Encrypt a message using a symmetric key (for group chats)
 * @param {string} message - The message to encrypt
 * @param {string} symmetricKey - Base64 encoded symmetric key
 * @returns {Object} Object containing iv and encrypted message
 */
const encryptGroupMessage = (message, symmetricKey) => {
  const iv = crypto.randomBytes(16);
  const key = Buffer.from(symmetricKey, 'base64');
  
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update(message, 'utf-8', 'base64');
  encrypted += cipher.final('base64');
  
  const authTag = cipher.getAuthTag().toString('base64');
  
  return {
    iv: iv.toString('base64'),
    encryptedMessage: encrypted,
    authTag
  };
};

/**
 * Decrypt a message using a symmetric key (for group chats)
 * @param {Object} encryptedData - Object containing iv, encryptedMessage and authTag
 * @param {string} symmetricKey - Base64 encoded symmetric key
 * @returns {string} Decrypted message
 */
const decryptGroupMessage = (encryptedData, symmetricKey) => {
  const { iv, encryptedMessage, authTag } = encryptedData;
  const key = Buffer.from(symmetricKey, 'base64');
  const ivBuffer = Buffer.from(iv, 'base64');
  const authTagBuffer = Buffer.from(authTag, 'base64');
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, ivBuffer);
  decipher.setAuthTag(authTagBuffer);
  
  let decrypted = decipher.update(encryptedMessage, 'base64', 'utf-8');
  decrypted += decipher.final('utf-8');
  
  return decrypted;
};

/**
 * Verify the integrity of a message using a digital signature
 * @param {string} message - The original message
 * @param {string} signature - Base64 encoded signature
 * @param {string} publicKey - Sender's public key
 * @returns {boolean} True if signature is valid
 */
const verifySignature = (message, signature, publicKey) => {
  const verify = crypto.createVerify('SHA256');
  verify.update(message);
  verify.end();
  
  return verify.verify(publicKey, Buffer.from(signature, 'base64'));
};

/**
 * Sign a message using the sender's private key
 * @param {string} message - The message to sign
 * @param {string} privateKey - Sender's private key
 * @returns {string} Base64 encoded signature
 */
const signMessage = (message, privateKey) => {
  const sign = crypto.createSign('SHA256');
  sign.update(message);
  sign.end();
  
  return sign.sign(privateKey).toString('base64');
};

module.exports = {
  generateKeyPair,
  encryptMessage,
  decryptMessage,
  generateGroupKey,
  encryptGroupMessage,
  decryptGroupMessage,
  verifySignature,
  signMessage
};