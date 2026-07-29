/**
 * @module utils/logger
 * @description Unified logging utility with colored output and spinner support.
 *
 * @author kilicdev
 * @license MIT
 */

import chalk from 'chalk';
import ora from 'ora';

export const logger = {
  info: (msg) => console.log(chalk.blue('ℹ'), msg),
  success: (msg) => console.log(chalk.green('✔'), msg),
  warn: (msg) => console.log(chalk.yellow('⚠'), msg),
  error: (msg) => console.log(chalk.red('✖'), msg),
  step: (msg) => console.log(chalk.cyan.bold(`\n=== ${msg} ===`)),

  spinner: (msg) => ora({
    text: msg,
    color: 'cyan'
  })
};

export default logger;
