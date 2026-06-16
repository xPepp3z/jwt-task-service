# Task API con JWT, Express e Sequelize

API REST in TypeScript per gestione utenti e task con autenticazione JWT.

Il progetto usa:

- Express 5
- Sequelize
- MySQL compatibile, ad esempio Amazon RDS MySQL o Aurora MySQL
- JWT
- express-validator
- Swagger UI
- ESLint, Prettier e Jest

## Struttura

- `src/server.ts`: bootstrap Express, istanza Sequelize, inizializzazione DB e mount rotte.
- `src/models/userModel.ts`: definizione model SQL `User` tramite `initUserModel`.
- `src/models/taskModel.ts`: definizione model SQL `Task` e associazioni tramite `initTaskModel`.
- `src/auth/*.ts`: register, login, delete account.
- `src/controllers/taskController.ts`: CRUD task.
- `src/middleware/authMiddleware.ts`: verifica JWT e validazioni auth.
- `src/middleware/taskMiddleware.ts`: validazioni task.
- `src/routes/*.ts`: rotte Express.
- `swagger.ts`: configurazione Swagger.

## Variabili Ambiente

Crea un file `.env` in root:

```env
JWT_SECRET=una_chiave_super_segreta
DATABASE_URL=mysql://admin:password@endpoint-rds.amazonaws.com:3306/tasks_jwt
DB_LOGGING=false
PORT=3000
```

In alternativa puoi usare le variabili separate:

```env
DB_HOST=endpoint-rds.amazonaws.com
DB_PORT=3306
DB_NAME=tasks_jwt
DB_USER=admin
DB_PASSWORD=password
DB_LOGGING=false
PORT=3000
```

Per locale puoi usare:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=tasks_jwt
DB_USER=root
DB_PASSWORD=
```

## Database

La configurazione Sequelize vive direttamente in `src/server.ts`.

Il server usa `DATABASE_URL` se presente; altrimenti usa le variabili separate `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.

All'avvio il server inizializza i model:

```ts
initUserModel(sequelize);
initTaskModel(sequelize);
```

Poi esegue:

```ts
sequelize.authenticate();
sequelize.sync();
```

Quindi verifica la connessione e sincronizza le tabelle definite dai model.

Tabelle:

- `users`
- `tasks`

Relazione:

- un utente ha molte task
- una task appartiene a un utente tramite `user_id`

## Installazione

```bash
npm install
```

## Avvio

```bash
npm run start
```

Il comando compila TypeScript e avvia il server su:

```txt
http://localhost:3000
```

Swagger UI:

```txt
http://localhost:3000/api-docs
```

## Script

- `npm run build`: compila TypeScript.
- `npm run start`: compila e avvia il server da `dist`.
- `npm run lint`: ESLint + Prettier check.
- `npm run format`: formatta il codice.
- `npm run test`: esegue Jest.
- `npm run validate`: lint + format check + test.

## Autenticazione

Il login genera un JWT firmato con `JWT_SECRET`.

Le rotte protette leggono il token da query parameter:

```txt
?token=<jwt>
```

Esempio:

```txt
GET /tasks/me?token=<jwt>
```

## Rotte

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `DELETE /auth/delete?token=<jwt>`

### Tasks

- `GET /tasks`
- `GET /tasks/me?token=<jwt>`
- `POST /tasks?token=<jwt>`
- `PATCH /tasks/:id?token=<jwt>`
- `PUT /tasks/:id?token=<jwt>`
- `DELETE /tasks/:id?token=<jwt>`

## Modelli

### User

- `id`: integer auto increment, primary key.
- `username`: string.
- `email`: string unique.
- `password`: string.

### Task

- `id`: integer auto increment, primary key.
- `title`: string.
- `completed`: boolean, default `false`.
- `userId`: foreign key verso `users.id`, salvata come `user_id`.

## Note

- Le password sono salvate in chiaro: per produzione usa bcrypt o Argon2.
- Il token in query parameter e' comodo per esercizio, ma in produzione e' preferibile `Authorization: Bearer <token>`.
- Per AWS SQL usa Amazon RDS MySQL o Aurora MySQL e imposta le variabili `DB_*`.
- `sequelize.sync()` va bene per sviluppo; per produzione sono preferibili migration controllate.
