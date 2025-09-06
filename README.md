# README.md

# Vercel Node.js API Project

This project is a Node.js application designed for deployment on Vercel using serverless functions. It includes an example API endpoint and demonstrates how to handle incoming requests.

## Project Structure

```
vercel-node-api
├── api
│   └── updateConfig.js
├── src
│   ├── types
│   │   └── index.ts
│   └── utils
│       └── logger.ts
├── package.json 
├── tsconfig.json
├── vercel.json
└── README.md
```

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd vercel-node-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Deploy to Vercel:**
   Make sure you have the Vercel CLI installed. Then run:
   ```bash
   vercel
   ```

## API Endpoint

- **POST /api/updateConfig**
  - This endpoint reads JSON from the request body and logs it to the console.

## License

This project is licensed under the MIT License.