# To use this Dockerfile, you have to set `output: 'standalone'` in your next.config.mjs file.
FROM gcr.io/distroless/nodejs24-debian13
WORKDIR /app

ENV PORT=3000



COPY --chown=nonroot:nonroot .next/standalone ./
COPY --chown=nonroot:nonroot .next/static ./.next/static
COPY --chown=nonroot:nonroot public ./public

# Copy bootstrap script (must exist at project root)
COPY --chown=nonroot:nonroot coldbrew-env-bootstrap.cjs ./coldbrew-env-bootstrap.cjs

EXPOSE 3000

USER nonroot

# Preload bootstrap script before app starts
ENV NODE_OPTIONS="--require /app/coldbrew-env-bootstrap.cjs"
CMD ["server.js"]
