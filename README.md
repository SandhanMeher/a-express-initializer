# Express CLI Init

A CLI tool to quickly initialize Express.js projects with TypeScript/JavaScript support and database options.

## Installation

\`\`\`bash
npm install
npm link  # This makes the CLI available globally as 'express-init'
\`\`\`

## Usage

\`\`\`bash
express-init create <project-name>
\`\`\`

The CLI will prompt you for:
- **Language**: TypeScript or JavaScript
- **Database**: MongoDB, PostgreSQL, MySQL, SQLite, or None

## Example

\`\`\`bash
express-init create my-api
# Select: TypeScript
# Select: MongoDB
\`\`\`

This will create a new Express.js project in the `my-api` directory with:
- Complete folder structure
- TypeScript configuration
- MongoDB setup
- Sample routes and controllers
- Environment configuration
- All necessary dependencies

## Features

✅ TypeScript or JavaScript support  
✅ Multiple database options (MongoDB, PostgreSQL, MySQL, SQLite)  
✅ Complete Express.js project structure  
✅ Security middleware (Helmet, CORS)  
✅ Request logging (Morgan)  
✅ Error handling middleware  
✅ RESTful API template  
✅ Environment variable setup  
✅ Ready-to-use routes and controllers  

## Project Structure Created

The CLI creates the following structure:

\`\`\`
project-name/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── types/          # TypeScript types (if TS)
│   ├── utils/          # Utility functions
│   ├── app.js/ts       # Express app setup
│   └── index.js/ts     # Server entry point
├── public/             # Static files
├── tests/              # Test files
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore file
├── package.json        # Project dependencies
├── tsconfig.json       # TypeScript config (if TS)
└── README.md           # Project documentation
\`\`\`

