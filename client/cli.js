#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');
const inquirer = require('inquirer');
const chalk = require('chalk');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 5000,
});

async function checkServerHealth() {
  try {
    const response = await api.get('/api/health');
    console.log(chalk.green('✓ Connected to server'));
    return true;
  } catch (error) {
    console.log(chalk.red('✗ Cannot connect to server at ' + SERVER_URL));
    return false;
  }
}

async function sendMessage(message) {
  console.log("message called");
  
  try {
    const response = await api.post('/message', { message });
    console.log(chalk.green('\n✓ Message sent!'));
    console.log(chalk.dim('Response:'), response.data);
    return true;
  } catch (error) {
    console.log(chalk.red('✗ Error sending message:'), error.response?.data || error.message);
    return false;
  }
}

async function main() {
  console.log(chalk.bold.cyan('\n🚀 Wilson CLI Client\n'));

  const isConnected = await checkServerHealth();
  if (!isConnected) {
    process.exit(1);
  }

  let running = true;
  while (running) {
    try {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'message',
          message: 'Enter a message to send:',
          validate: (input) => input.trim() !== '' || 'Message cannot be empty',
        },
        {
          type: 'confirm',
          name: 'continue',
          message: 'Send another message?',
          default: true,
        },
      ]);

      await sendMessage(answers.message);
      running = answers.continue;
    } catch (error) {
      if (error.isTtyError) {
        console.log(chalk.red('Prompt could not be rendered'));
        running = false;
      } else {
        running = false;
      }
    }
  }

  console.log(chalk.cyan('\nGoodbye!\n'));
}

main().catch((error) => {
  console.error(chalk.red('Fatal error:'), error.message);
  process.exit(1);
});
