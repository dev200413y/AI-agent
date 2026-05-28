import { createApp } from './createApp.js';

const port = process.env.PORT || 4000;
const app = createApp();

app.listen(port, () => {
  console.log(`EveryAgent API running on http://localhost:${port}`);
});
