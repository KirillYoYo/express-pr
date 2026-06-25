FROM node:20-alpine

WORKDIR /app

# Копируем package.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем исходники
COPY . .

# Открываем порт (из .env или дефолт)
EXPOSE 3000

# Запускаем в режиме разработки
CMD ["npm", "run", "dev"]