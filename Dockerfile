# Use Node 20
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
COPY prisma ./prisma
COPY src/sdk ./src/sdk
RUN npm ci

# Copy rest of the project
COPY . .
RUN chmod +x docker-entrypoint.sh

# Build Next.js app
ARG DATABASE_URL=mysql://user:pass@127.0.0.1:3306/difm_pmt
RUN DATABASE_URL=$DATABASE_URL npm run build

# Expose app port
EXPOSE 3000

# Start app
CMD ["./docker-entrypoint.sh"]
