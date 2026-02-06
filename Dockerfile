FROM mcr.microsoft.com/playwright:v1.58.1-jammy

# Create app directory
WORKDIR /app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Bundle app source
COPY . .

# Build TypeScript
RUN npm run build

# Set environment variables
ENV NODE_ENV=production
ENV BROWSER_DATA_DIR=/app/user_data

# Create directory for persistent browser data
RUN mkdir -p /app/user_data

# Command to run the MCP server
CMD ["node", "build/index.js"]
