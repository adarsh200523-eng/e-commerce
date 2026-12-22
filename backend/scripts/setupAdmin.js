const path = require('path');
const readline = require('readline');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

const askSecret = (prompt) => new Promise((resolve, reject) => {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    reject(new Error('Run this command in an interactive terminal'));
    return;
  }

  let value = '';
  let settled = false;
  const onClose = () => {
    if (!settled) {
      settled = true;
      reject(new Error('Terminal input closed'));
    }
  };
  const cleanup = () => {
    input.setRawMode(false);
    input.pause();
    input.removeListener('data', onData);
    input.removeListener('close', onClose);
    process.stdout.write('\n');
  };
  const onData = (chunk) => {
    for (const character of chunk.toString('utf8')) {
      if (character === '\u0003' || character === '\u0004') {
        settled = true;
        cleanup();
        reject(new Error('Password entry cancelled'));
        return;
      }
      if (character === '\r' || character === '\n') {
        settled = true;
        cleanup();
        resolve(value);
        return;
      }
      if (character === '\u007f' || character === '\b') {
        value = value.slice(0, -1);
      } else if (character >= ' ') {
        value += character;
      }
    }
  };

  process.stdout.write(prompt);
  input.setRawMode(true);
  input.resume();
  input.on('data', onData);
  input.once('close', onClose);
});

const setupAdmin = async () => {
  if (!process.stdin.isTTY) {
    throw new Error('Run this command in an interactive terminal');
  }
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  const prompts = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    const email = (await new Promise((resolve) => {
      prompts.question('Admin email: ', resolve);
    })).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid email address');
    }

    const existingUser = await User.findOne({ email });
    const enteredName = (await new Promise((resolve) => {
      prompts.question(
        existingUser ? `Name [${existingUser.name}]: ` : 'Admin name: ',
        resolve
      );
    })).trim();
    const name = enteredName || (existingUser && existingUser.name);
    if (!name) {
      throw new Error('Admin name is required');
    }

    console.log(`\nDatabase: ${mongoose.connection.name}`);
    const confirmation = await new Promise((resolve) => {
      prompts.question(
        `This will ${existingUser ? 'reset' : 'create'} admin ${email}. Continue? (y/N): `,
        resolve
      );
    });
    if (confirmation.trim().toLowerCase() !== 'y') {
      console.log('Admin setup cancelled.');
      return;
    }

    prompts.close();
    const password = await askSecret('New password (minimum 12 characters): ');
    if (password.length < 12) {
      throw new Error('Password must be at least 12 characters');
    }
    const confirmationPassword = await askSecret('Confirm new password: ');
    if (password !== confirmationPassword) {
      throw new Error('Passwords do not match');
    }

    const user = existingUser || new User({ email });
    user.name = name;
    user.password = await bcrypt.hash(password, 12);
    user.role = 'admin';
    await user.save();

    console.log(`Admin account ${existingUser ? 'reset' : 'created'} successfully.`);
  } finally {
    prompts.close();
    await mongoose.disconnect();
  }
};

setupAdmin().catch((error) => {
  console.error(`Admin setup failed: ${error.message}`);
  process.exitCode = 1;
});
