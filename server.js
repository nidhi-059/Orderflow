import app from './src/app.js'; // db.js loads .env

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`OrderFlow on http://localhost:${port}`));
