import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createProject(projectName, options) {
  const targetPath = path.resolve(process.cwd(), projectName);
  
  // Create project directory
  await fs.ensureDir(targetPath);
  
  const ext = options.language === 'typescript' ? 'ts' : 'js';
  const isTypeScript = options.language === 'typescript';

  // Create folder structure
  const folders = [
    'src',
    'src/routes',
    'src/controllers',
    'src/models',
    'src/middleware',
    'src/config',
    'src/utils',
    'src/types',
    'public',
    'tests'
  ];

  for (const folder of folders) {
    await fs.ensureDir(path.join(targetPath, folder));
  }

  // Generate package.json
  await generatePackageJson(targetPath, options, isTypeScript);

  // Generate main server file
  await generateServerFile(targetPath, ext, options, isTypeScript);

  // Generate app file
  await generateAppFile(targetPath, ext, options, isTypeScript);

  // Generate routes
  await generateRoutes(targetPath, ext, isTypeScript);

  // Generate controllers
  await generateControllers(targetPath, ext, isTypeScript);

  // Generate config files
  await generateConfigFiles(targetPath, ext, options, isTypeScript);

  // Generate middleware
  await generateMiddleware(targetPath, ext, isTypeScript);

  // Generate .env.example
  await generateEnvExample(targetPath, options);

  // Generate .gitignore
  await generateGitignore(targetPath, isTypeScript);

  // Generate README
  await generateReadme(targetPath, projectName, options);

  // Generate TypeScript config if needed
  if (isTypeScript) {
    await generateTypeScriptConfig(targetPath);
  }
}

async function generatePackageJson(targetPath, options, isTypeScript) {
  const dependencies = {
    express: '^4.18.2',
    cors: '^2.8.5',
    dotenv: '^16.3.1',
    helmet: '^7.1.0',
    morgan: '^1.10.0'
  };

  const devDependencies = isTypeScript
    ? {
        '@types/express': '^4.17.21',
        '@types/cors': '^2.8.17',
        '@types/node': '^20.10.6',
        '@types/morgan': '^1.9.9',
        'typescript': '^5.3.3',
        'ts-node': '^10.9.2',
        'nodemon': '^3.0.2',
        'ts-node-dev': '^2.0.0'
      }
    : {
        nodemon: '^3.0.2'
      };

  // Add database dependencies
  switch (options.database) {
    case 'mongodb':
      dependencies.mongoose = '^8.0.3';
      if (isTypeScript) {
        devDependencies['@types/mongoose'] = '^5.11.97';
      }
      break;
    case 'postgresql':
      dependencies.pg = '^8.11.3';
      dependencies['pg-hstore'] = '^2.3.4';
      dependencies.sequelize = '^6.35.2';
      if (isTypeScript) {
        devDependencies['@types/pg'] = '^8.10.9';
      }
      break;
    case 'mysql':
      dependencies.mysql2 = '^3.6.5';
      dependencies.sequelize = '^6.35.2';
      break;
    case 'sqlite':
      dependencies['better-sqlite3'] = '^9.2.2';
      dependencies.sequelize = '^6.35.2';
      if (isTypeScript) {
        devDependencies['@types/better-sqlite3'] = '^7.6.8';
      }
      break;
  }

  const packageJson = {
    name: path.basename(targetPath),
    version: '1.0.0',
    description: 'Express.js application',
    main: isTypeScript ? 'dist/index.js' : 'src/index.js',
    type: 'module',
    scripts: {
      start: isTypeScript ? 'node dist/index.js' : 'node src/index.js',
      dev: isTypeScript
        ? 'ts-node-dev --respawn --transpile-only src/index.ts'
        : 'nodemon src/index.js',
      build: isTypeScript ? 'tsc' : 'echo "No build step for JavaScript"',
      test: 'echo "Error: no test specified" && exit 1'
    },
    keywords: ['express', 'api'],
    author: '',
    license: 'ISC',
    dependencies,
    devDependencies
  };

  await fs.writeJSON(path.join(targetPath, 'package.json'), packageJson, { spaces: 2 });
}

async function generateServerFile(targetPath, ext, options, isTypeScript) {
  const content = isTypeScript
    ? `import app from './app.js';
import { config } from './config/index.js';

const PORT = config.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`🚀 Server running on http://localhost:\${PORT}\`);
});`
    : `import app from './app.js';
import { config } from './config/index.js';

const PORT = config.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`🚀 Server running on http://localhost:\${PORT}\`);
});`;

  await fs.writeFile(path.join(targetPath, `src/index.${ext}`), content);
}

async function generateAppFile(targetPath, ext, options, isTypeScript) {
  const dbImport = getDatabaseImport(options.database, ext);
  const dbConnection = getDatabaseConnection(options.database, ext);

  const content = isTypeScript
    ? `import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';
${dbImport}

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to Express API' });
});

// Import routes
import userRoutes from './routes/user.routes.js';
app.use('/api/users', userRoutes);

// Database connection
${dbConnection}

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;`
    : `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';
${dbImport}

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Express API' });
});

// Import routes
import userRoutes from './routes/user.routes.js';
app.use('/api/users', userRoutes);

// Database connection
${dbConnection}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;`;

  await fs.writeFile(path.join(targetPath, `src/app.${ext}`), content);
}

function getDatabaseImport(db, ext) {
  switch (db) {
    case 'mongodb':
      return `import mongoose from 'mongoose';`;
    case 'postgresql':
      return `import { Sequelize } from 'sequelize';`;
    case 'mysql':
      return `import { Sequelize } from 'sequelize';`;
    case 'sqlite':
      return `import { Sequelize } from 'sequelize';`;
    default:
      return '';
  }
}

function getDatabaseConnection(db, ext) {
  const isTS = ext === 'ts';
  const configObj = isTS ? 'config' : 'config';

  switch (db) {
    case 'mongodb':
      return isTS
        ? `mongoose.connect(config.MONGODB_URI || 'mongodb://localhost:27017/${configObj.DB_NAME || 'mydb'}')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));`
        : `mongoose.connect(config.MONGODB_URI || 'mongodb://localhost:27017/mydb')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));`;
    case 'postgresql':
      return isTS
        ? `const sequelize = new Sequelize(config.DB_NAME || 'mydb', config.DB_USER || 'postgres', config.DB_PASSWORD || 'password', {
  host: config.DB_HOST || 'localhost',
  dialect: 'postgres',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ PostgreSQL connected'))
  .catch((err) => console.error('❌ PostgreSQL connection error:', err));`
        : `const sequelize = new Sequelize(config.DB_NAME || 'mydb', config.DB_USER || 'postgres', config.DB_PASSWORD || 'password', {
  host: config.DB_HOST || 'localhost',
  dialect: 'postgres',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ PostgreSQL connected'))
  .catch((err) => console.error('❌ PostgreSQL connection error:', err));`;
    case 'mysql':
      return isTS
        ? `const sequelize = new Sequelize(config.DB_NAME || 'mydb', config.DB_USER || 'root', config.DB_PASSWORD || 'password', {
  host: config.DB_HOST || 'localhost',
  dialect: 'mysql',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ MySQL connected'))
  .catch((err) => console.error('❌ MySQL connection error:', err));`
        : `const sequelize = new Sequelize(config.DB_NAME || 'mydb', config.DB_USER || 'root', config.DB_PASSWORD || 'password', {
  host: config.DB_HOST || 'localhost',
  dialect: 'mysql',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ MySQL connected'))
  .catch((err) => console.error('❌ MySQL connection error:', err));`;
    case 'sqlite':
      return isTS
        ? `const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.DB_PATH || './database.sqlite',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ SQLite connected'))
  .catch((err) => console.error('❌ SQLite connection error:', err));`
        : `const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.DB_PATH || './database.sqlite',
  logging: false
});

sequelize.authenticate()
  .then(() => console.log('✅ SQLite connected'))
  .catch((err) => console.error('❌ SQLite connection error:', err));`;
    default:
      return '// No database configured';
  }
}

async function generateRoutes(targetPath, ext, isTypeScript) {
  const content = isTypeScript
    ? `import { Router, Request, Response } from 'express';
import * as userController from '../controllers/user.controller.js';

const router = Router();

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;`
    : `import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';

const router = Router();

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;`;

  await fs.writeFile(path.join(targetPath, `src/routes/user.routes.${ext}`), content);
}

async function generateControllers(targetPath, ext, isTypeScript) {
  const content = isTypeScript
    ? `import { Request, Response } from 'express';

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    // TODO: Implement get all users logic
    res.json({ message: 'Get all users' });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // TODO: Implement get user by id logic
    res.json({ message: \`Get user with id: \${id}\` });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    // TODO: Implement create user logic
    res.status(201).json({ message: 'Create user', data: req.body });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // TODO: Implement update user logic
    res.json({ message: \`Update user with id: \${id}\`, data: req.body });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // TODO: Implement delete user logic
    res.json({ message: \`Delete user with id: \${id}\` });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error });
  }
};`
    : `export const getAllUsers = async (req, res) => {
  try {
    // TODO: Implement get all users logic
    res.json({ message: 'Get all users' });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    // TODO: Implement get user by id logic
    res.json({ message: \`Get user with id: \${id}\` });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
};

export const createUser = async (req, res) => {
  try {
    // TODO: Implement create user logic
    res.status(201).json({ message: 'Create user', data: req.body });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    // TODO: Implement update user logic
    res.json({ message: \`Update user with id: \${id}\`, data: req.body });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    // TODO: Implement delete user logic
    res.json({ message: \`Delete user with id: \${id}\` });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error });
  }
};`;

  await fs.writeFile(path.join(targetPath, `src/controllers/user.controller.${ext}`), content);
}

async function generateConfigFiles(targetPath, ext, options, isTypeScript) {
  const content = isTypeScript
    ? `import dotenv from 'dotenv';

dotenv.config();

export const config = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
${getDatabaseConfig(options.database)}
};`
    : `import dotenv from 'dotenv';

dotenv.config();

export const config = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
${getDatabaseConfig(options.database)}
};`;

  await fs.writeFile(path.join(targetPath, `src/config/index.${ext}`), content);
}

function getDatabaseConfig(db) {
  switch (db) {
    case 'mongodb':
      return `  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/mydb',
  DB_NAME: process.env.DB_NAME || 'mydb',`;
    case 'postgresql':
      return `  DB_NAME: process.env.DB_NAME || 'mydb',
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || 'password',
  DB_HOST: process.env.DB_HOST || 'localhost',`;
    case 'mysql':
      return `  DB_NAME: process.env.DB_NAME || 'mydb',
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || 'password',
  DB_HOST: process.env.DB_HOST || 'localhost',`;
    case 'sqlite':
      return `  DB_PATH: process.env.DB_PATH || './database.sqlite',`;
    default:
      return '';
  }
}

async function generateMiddleware(targetPath, ext, isTypeScript) {
  // Error handler middleware
  const errorHandlerContent = isTypeScript
    ? `import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err.stack);
  res.status(500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};`
    : `export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};`;

  await fs.writeFile(path.join(targetPath, `src/middleware/errorHandler.${ext}`), errorHandlerContent);

  // Auth middleware placeholder
  const authContent = isTypeScript
    ? `import { Request, Response, NextFunction } from 'express';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  // TODO: Implement authentication logic
  next();
};`
    : `export const authenticate = (req, res, next) => {
  // TODO: Implement authentication logic
  next();
};`;

  await fs.writeFile(path.join(targetPath, `src/middleware/auth.${ext}`), authContent);
}

async function generateEnvExample(targetPath, options) {
  let envContent = `PORT=3000
NODE_ENV=development
`;

  switch (options.database) {
    case 'mongodb':
      envContent += `MONGODB_URI=mongodb://localhost:27017/mydb
DB_NAME=mydb
`;
      break;
    case 'postgresql':
      envContent += `DB_NAME=mydb
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
`;
      break;
    case 'mysql':
      envContent += `DB_NAME=mydb
DB_USER=root
DB_PASSWORD=password
DB_HOST=localhost
`;
      break;
    case 'sqlite':
      envContent += `DB_PATH=./database.sqlite
`;
      break;
  }

  await fs.writeFile(path.join(targetPath, '.env.example'), envContent);
}

async function generateGitignore(targetPath, isTypeScript) {
  const content = `node_modules/
.env
.env.local
dist/
*.log
.DS_Store
coverage/
.nyc_output/
${isTypeScript ? '*.tsbuildinfo' : ''}
`;

  await fs.writeFile(path.join(targetPath, '.gitignore'), content);
}

async function generateReadme(targetPath, projectName, options) {
  const readme = `# ${projectName}

Express.js backend application ${options.language === 'typescript' ? 'with TypeScript' : ''}.

## Features

- Express.js framework
- ${options.language === 'typescript' ? 'TypeScript' : 'JavaScript'} support
- ${options.database !== 'none' ? `${options.database} database integration` : 'No database (add your own)'}
- Security middleware (Helmet, CORS)
- Request logging (Morgan)
- Error handling middleware
- RESTful API structure

## Installation

\`\`\`bash
npm install
\`\`\`

## Configuration

Copy \`.env.example\` to \`.env\` and update the values:

\`\`\`bash
cp .env.example .env
\`\`\`

## Running the application

Development mode:
\`\`\`bash
npm run dev
\`\`\`

Production mode:
\`\`\`bash
${options.language === 'typescript' ? 'npm run build\nnpm start' : 'npm start'}
\`\`\`

## Project Structure

\`\`\`
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Custom middleware
├── models/         # Database models
├── routes/         # API routes
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── app.js          # Express app setup
└── index.js        # Server entry point
\`\`\`

## License

ISC
`;

  await fs.writeFile(path.join(targetPath, 'README.md'), readme);
}

async function generateTypeScriptConfig(targetPath) {
  const tsconfig = {
    compilerOptions: {
      target: 'ES2022',
      module: 'ES2022',
      lib: ['ES2022'],
      outDir: './dist',
      rootDir: './src',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      moduleResolution: 'node',
      resolveJsonModule: true,
      declaration: true,
      declarationMap: true,
      sourceMap: true
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist', 'tests']
  };

  await fs.writeJSON(path.join(targetPath, 'tsconfig.json'), tsconfig, { spaces: 2 });
}

