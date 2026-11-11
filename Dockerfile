FROM node:22.23.4-bookworm-slim AS bot-build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22.23.4-bookworm-slim AS nodelink-build
ARG INCLUDE_NODELINK=true
ARG NODELINK_REPOSITORY=PerformanC/NodeLink
ARG NODELINK_REF=dev
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git python3 make g++ \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/nodelink \
    && if [ "$INCLUDE_NODELINK" = "true" ]; then \
         git clone --depth 1 --branch "$NODELINK_REF" "https://github.com/${NODELINK_REPOSITORY}.git" /opt/nodelink \
         && cd /opt/nodelink \
         && npm pkg set "overrides.basic-ftp=6.2.1" \
         && if [ -f package-lock.json ] || [ -f npm-shrinkwrap.json ]; then \
              npm install --package-lock-only --ignore-scripts --include=dev; \
            fi \
         && if [ -f package-lock.json ] || [ -f npm-shrinkwrap.json ]; then \
              npm ci --include=dev; \
            else \
              npm install --include=dev; \
            fi \
         && npm prune --omit=dev; \
       else \
         echo 'Building for an external NodeLink endpoint; embedded NodeLink omitted.'; \
       fi

FROM node:22.23.4-bookworm-slim AS runtime

ENV NODE_ENV=production \
    NODELINK_DIR=/opt/nodelink
WORKDIR /app
RUN npm install --global npm@12.2.2

COPY --from=bot-build --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=bot-build --chown=node:node /app/node_modules ./node_modules
COPY --from=bot-build --chown=node:node /app/dist ./dist
COPY --from=nodelink-build --chown=node:node /opt/nodelink /opt/nodelink
COPY --chown=node:node entrypoint.sh nodelink.config.ts ./
RUN sed -i 's/\r$//' /app/entrypoint.sh

USER node
ENTRYPOINT ["bash", "/app/entrypoint.sh"]
