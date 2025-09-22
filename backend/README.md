Backend structure

src/

- app.js: Express app composition (middleware + routes)
- server.js: Bootstraps the HTTP server
- config/: Environment and constants
- lib/prisma.js: Prisma client singleton
- middleware/: Cross-cutting concerns (auth)
- routes/: Route definitions (auth, categories)
- controllers/: Route handlers that orchestrate requests
- services/: Business/data logic (Prisma operations)
- utils/: Helper utilities (icon map)

Scripts

- npm start: nodemon src/server.js
