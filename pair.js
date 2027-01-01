import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

export function normalizeNumber(value) {
  return String(value || '').replace(/\D/g, '').replace(/^0+/, '');
}

export async function getPhoneNumber() {
  if (process.env.PHONE_NUMBER) {
    const number = normalizeNumber(process.env.PHONE_NUMBER);
    if (number.length < 8 || number.length > 15) throw new Error('PHONE_NUMBER must include country code, e.g. 2557XXXXXXXX.');
    return number;
  }
  if (!input.isTTY) throw new Error('Set PHONE_NUMBER in your hosting environment variables, including country code.');
  const rl = readline.createInterface({ input, output });
  try {
    const number = normalizeNumber(await rl.question('Enter WhatsApp number with country code (example 2557XXXXXXXX): '));
    if (number.length < 8 || number.length > 15) throw new Error('Invalid phone number. Include country code, digits only.');
    return number;
  } finally {
    rl.close();
  }
}

export async function printPairingCode(sock, number) {
  const code = await sock.requestPairingCode(number);
  console.log('\n======================================');
  console.log('       BADBOY-XMD PAIRING CODE');
  console.log('======================================');
  console.log('Your code: ' + code);
  console.log('WhatsApp > Linked Devices > Link a Device');
  console.log('Choose "Link with phone number instead"');
  console.log('Enter the code above.');
  console.log('======================================\n');
}