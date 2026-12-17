FROM node:24-alpine
WORKDIR /app
COPY package.json sunucu.js ./
COPY public ./public
RUN mkdir /veri && chown node:node /veri
ENV NODE_ENV=production VERI=/veri PORT=8080
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
CMD ["node", "sunucu.js"]
