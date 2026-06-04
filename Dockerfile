# Stage 1: Build the React application
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies using legacy-peer-deps to avoid conflict alerts
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code and compile production bundles
COPY . .
RUN npm run build

# Stage 2: Serve built assets using Nginx
FROM nginx:1.25-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
