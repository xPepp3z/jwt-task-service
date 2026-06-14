# JWT Task Service con Express, Dynamoose e Serverless

API REST in TypeScript per registrazione/login utenti e gestione task con JWT.

Il progetto usa:

- Express 5
- Dynamoose su DynamoDB
- JWT per autenticazione
- express-validator per validazioni
- Swagger UI per documentazione
- Serverless Framework con Lambda, HTTP API, DynamoDB e Lambda Layer

## Architettura

- `src/app.ts`: definisce l'app Express, middleware, Swagger e rotte.
- `src/server.ts`: avvio locale con `app.listen`.
- `src/lambda.ts`: handler AWS Lambda tramite `serverless-http`.
- `src/models/userModel.ts`: model Dynamoose `User`.
- `src/models/taskModel.ts`: model Dynamoose `Task`.
- `src/routes/authRoutes.ts`: rotte auth/account.
- `src/routes/taskRoutes.ts`: rotte task.
- `src/auth/*.ts`: register, login, delete account.
- `src/controllers/taskController.ts`: CRUD task.
- `src/middleware/*.ts`: JWT e validazioni.
- `serverless.ts`: configurazione Serverless per layer e funzioni.
- `layer/nodejs/package.json`: dipendenze runtime da pubblicare nel Lambda Layer.
- `swagger.ts`: configurazione OpenAPI/Swagger.

## DynamoDB e Dynamoose

Non esiste una `connect` come con MongoDB/Mongoose.

Dynamoose usa internamente AWS SDK. In AWS Lambda, region e credenziali vengono fornite dal runtime e dal ruolo IAM creato da Serverless.

I nomi tabella arrivano da variabili ambiente:

```ts
USERS_TABLE;
TASKS_TABLE;
```

Queste variabili sono impostate in `serverless.ts`.

## Tabelle DynamoDB

Serverless crea:

- tabella users: `${service}-users-${stage}`
- tabella tasks: `${service}-tasks-${stage}`

Indici:

- `emailIndex` su `User.email`, usato per register/login.
- `userIndex` su `Task.user`, usato per recuperare le task dell'utente.

Le tabelle usano `PAY_PER_REQUEST`.

## Variabili Ambiente

Per sviluppo locale e deploy serve almeno:

```env
JWT_SECRET=una_chiave_super_segreta
```

In deploy, `USERS_TABLE` e `TASKS_TABLE` sono passate automaticamente da Serverless.

## Installazione

```bash
npm install
```

## Avvio Locale

```bash
npm run start
```

Lo script compila TypeScript e avvia Express su:

```txt
http://localhost:3000
```

Swagger UI:

```txt
http://localhost:3000/api-docs
```

Nota: per usare davvero DynamoDB in locale serve configurare un ambiente DynamoDB/LocalStack o puntare ad AWS con credenziali valide. Il progetto e' pensato principalmente per deploy Serverless su AWS.

## Serverless: Layer e Funzioni

Il progetto usa `serverless.ts` con due modalita:

- `DEPLOY=layer`: pubblica il Lambda Layer con le dipendenze runtime.
- `DEPLOY=functions`: pubblica la Lambda, API Gateway, DynamoDB e IAM.

### Preparare il Layer

```bash
npm run prepare:layer
```

Installa le dipendenze runtime dentro:

```txt
layer/nodejs/node_modules
```

### Package Layer senza Deploy

```bash
npm run package:layer
```

### Deploy Layer

```bash
npm run deploy:layer
```

AWS crea una versione del layer. La Lambda deve poi usare quella versione tramite `LAYER_VERSION`.

### Package Funzioni senza Deploy

```bash
npm run package:functions:dev
```

### Deploy Funzioni

```bash
npm run deploy:functions:dev
```

Questo deploy crea/aggiorna:

- Lambda
- HTTP API Gateway
- tabelle DynamoDB
- indici DynamoDB
- ruolo IAM
- variabili ambiente
- collegamento al Lambda Layer

Se il layer pubblicato non e' la versione `1`, cambia `LAYER_VERSION` nello script o lancia manualmente:

```bash
cross-env DEPLOY=functions LAYER_VERSION=2 serverless deploy --stage dev
```

## Flusso Deploy Consigliato

Prima pubblicazione:

```bash
npm run deploy:layer
npm run deploy:functions:dev
```

Se cambi solo codice applicativo:

```bash
npm run deploy:functions:dev
```

Se cambi dipendenze runtime:

```bash
npm run deploy:layer
npm run deploy:functions:dev
```

## Script Disponibili

- `npm run build`: compila TypeScript in `dist`.
- `npm run start`: build + avvio locale.
- `npm run prepare:layer`: installa dipendenze runtime nel layer.
- `npm run package:layer`: crea package locale del layer.
- `npm run package:functions:dev`: crea package locale delle funzioni dev.
- `npm run deploy:layer`: deploy del Lambda Layer.
- `npm run deploy:functions:dev`: deploy Lambda/API/DynamoDB su stage dev.
- `npm run deploy`: alias di `deploy:functions:dev`.
- `npm run remove:layer`: rimuove stack layer.
- `npm run remove:functions:dev`: rimuove stack funzioni dev.
- `npm run remove`: alias di `remove:functions:dev`.
- `npm run lint`: ESLint + Prettier check.
- `npm run format`: formatta con Prettier.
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

Nota: per produzione e' preferibile usare header:

```txt
Authorization: Bearer <jwt>
```

## Rotte API

Base locale:

```txt
http://localhost:3000
```

### Auth

- `POST /auth/register`: registra un utente.
- `POST /auth/login`: effettua login e restituisce token JWT.
- `DELETE /auth/delete?token=<jwt>`: elimina utente autenticato e relative task.

### Tasks

- `GET /tasks`: lista tutte le task.
- `GET /tasks/me?token=<jwt>`: lista task dell'utente autenticato.
- `POST /tasks?token=<jwt>`: crea task.
- `PATCH /tasks/:id?token=<jwt>`: aggiorna parzialmente task.
- `PUT /tasks/:id?token=<jwt>`: aggiorna completamente task.
- `DELETE /tasks/:id?token=<jwt>`: elimina task.

## Modelli Dati

### User

- `id`: string UUID, hash key.
- `username`: string.
- `email`: string, indicizzata con `emailIndex`.
- `password`: string.

### Task

- `id`: string UUID, hash key.
- `title`: string.
- `completed`: boolean, default `false`.
- `user`: string, id utente, indicizzato con `userIndex`.

## Note Importanti

- Le password sono ancora salvate in chiaro: per produzione usare bcrypt o Argon2.
- Il token in query parameter e' comodo per esercizio, ma meno sicuro dell'header Authorization.
- `serverless.ts` sostituisce `serverless.yml` per poter scegliere tra deploy layer e deploy funzioni via variabile `DEPLOY`.
- `layer/nodejs/node_modules` non e' versionato: viene generato da `npm run prepare:layer`.
- I test Jest attuali potrebbero non essere presenti: in quel caso `npm test` termina con `No tests found`.

## Possibili Miglioramenti

- Hash password in registrazione.
- Passare JWT su header Authorization.
- Aggiungere test di integrazione sulle rotte.
- Aggiungere `helmet`, rate limiting e CORS configurato.
- Automatizzare il recupero dell'ultima versione layer dopo `deploy:layer`.
