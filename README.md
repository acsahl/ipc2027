# IPC Florida Bible reading 2027

Read through the Bible together in 2027. React and Vite, with Netlify Functions and MongoDB for accounts.

## Put it online

1. In MongoDB Atlas, create a database user (Database Access) and allow Netlify to connect (Network Access). Netlify has no fixed address on most plans, so this usually means allowing access from anywhere, with a long, unique database password.
2. In Netlify, choose **Add new project > Import an existing project** and pick this repository. The build settings come from `netlify.toml`.
3. Under **Project configuration > Environment variables**, add:

| Name | Value |
| --- | --- |
| `MONGODB_URI` | The connection string from Atlas, with the password filled in |
| `MONGODB_DB` | `ipc2027` |
| `JWT_SECRET` | At least 32 random characters, for example from `openssl rand -hex 32` |

4. Deploy again so the new values are used.

Never commit these values. `.env` is ignored by git.

## Run it on your computer

```
npm install
cp .env.example .env   # then fill it in
npm run dev
```

Reading works without a database. Accounts need one.

## Tests

`npm test` checks the plan. To check accounts too, point it at a throwaway database:

```
MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm test
```

## Add a month

Readings are in `shared/plan-data.js`. January, March and April are in. The tests check that an added month has every day and skips no chapter.

## Book pictures

Genesis has one picture, in `src/scenes`, that gains a piece for each day read. `npx vite` and then `/preview/genesis.html` shows every day without marking anything read.

## Credits

The King James Version text in `public/bible` comes from [aruljohn/Bible-kjv](https://github.com/aruljohn/Bible-kjv). See `public/bible/LICENSE.txt`.
