FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --production --ignore-scripts
COPY . .
RUN npm run build
CMD ["node", "dist/main.js"]
