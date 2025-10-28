FROM node:20-alpine

RUN npm install -g pm2

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY prisma ./prisma/

RUN npx prisma generate

COPY . .

COPY ecosystem.config.cjs ./

EXPOSE 5010

CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]