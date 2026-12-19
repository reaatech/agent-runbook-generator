#!/usr/bin/env node
/**
 * CLI - Command-line interface entry point
 */

import { Command } from 'commander';
import packageJson from '../package.json' with { type: 'json' };
import { analyzeCommand } from './commands/analyze.command.js';
import { exportCommand } from './commands/export.command.js';
import { generateCommand } from './commands/generate.command.js';
import { serveCommand } from './commands/serve.command.js';
import { validateCommand } from './commands/validate.command.js';

function main(): void {
  const program = new Command();

  program
    .name('agent-runbook-generator')
    .description('Generate operator runbooks from service repositories using AI')
    .version(packageJson.version);

  // Register commands
  analyzeCommand(program);
  generateCommand(program);
  validateCommand(program);
  exportCommand(program);
  serveCommand(program);

  program.parse(process.argv);
}

main();
