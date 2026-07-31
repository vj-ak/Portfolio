# Build Stage
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files first for better caching
COPY package.json package-lock.json ./

# Install dependencies (npm install tolerates cross-platform lock drift for sharp's optional deps)
RUN npm install --no-audit --no-fund

# Copy the rest of the application code
COPY . .

# Build the application (Next.js static export -> /app/out)
RUN npm run build

# Production Stage
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static export from the build stage
COPY --from=build /app/out /usr/share/nginx/html

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
