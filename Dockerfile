# Use Node 22
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# Copy rest of the project
COPY . .

# Build Next.js app
ARG DATABASE_URL=mysql://user:pass@127.0.0.1:3306/difm_pmt
RUN DATABASE_URL=$DATABASE_URL npm run build

# Expose app port
EXPOSE 3000

# Start app
CMD ["sh", "-c", "npm run db:deploy && npm start"]
