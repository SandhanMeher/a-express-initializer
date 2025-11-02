#!/usr/bin/env node

import { program } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProject } from '../lib/generator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

program
  .name('express-init')
  .description('CLI tool to initialize Express.js projects')
  .version('1.0.0');

program
  .command('create <project-name>')
  .description('Create a new Express.js project')
  .action(async (projectName) => {
    try {
      // Check if directory already exists
      const targetPath = path.resolve(process.cwd(), projectName);
      if (await fs.pathExists(targetPath)) {
        console.log(chalk.red(`Error: Directory "${projectName}" already exists!`));
        process.exit(1);
      }

      // Prompt for options
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'language',
          message: 'Select language:',
          choices: [
            { name: 'TypeScript', value: 'typescript' },
            { name: 'JavaScript', value: 'javascript' }
          ]
        },
        {
          type: 'list',
          name: 'database',
          message: 'Select database:',
          choices: [
            { name: 'MongoDB', value: 'mongodb' },
            { name: 'PostgreSQL', value: 'postgresql' },
            { name: 'MySQL', value: 'mysql' },
            { name: 'SQLite', value: 'sqlite' },
            { name: 'None', value: 'none' }
          ]
        }
      ]);

      console.log(chalk.blue(`\nCreating Express.js project: ${projectName}...`));
      
      await createProject(projectName, {
        language: answers.language,
        database: answers.database
      });

      console.log(chalk.green(`\n✅ Project "${projectName}" created successfully!`));
      console.log(chalk.yellow(`\nNext steps:`));
      console.log(chalk.white(`  cd ${projectName}`));
      console.log(chalk.white(`  npm install`));
      console.log(chalk.white(`  npm run dev`));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parse();

