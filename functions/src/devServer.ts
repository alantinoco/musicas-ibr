import { buildDefaultApp } from './index';

const port: number = Number.parseInt(process.env.PORT ?? '3001', 10);
const app = buildDefaultApp();

app.listen(port, (): void => {
  console.log(`[admin-api] Local dev server listening on http://localhost:${port}`);
});
