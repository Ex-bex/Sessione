FROM node:22-alpine

WORKDIR /app

COPY package.json index.html styles.css app.js manifest.json sw.js ./
COPY scripts ./scripts
COPY icons ./icons
COPY data ./data

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080 \
    DISCOVERY_PORT=48080 \
    NO_OPEN=1

EXPOSE 8080/tcp
EXPOSE 48080/udp

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+(process.env.PORT||8080)+'/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

USER node

CMD ["node", "scripts/server.js"]
