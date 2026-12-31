require('dotenv').config();
const app = require('./app');
const port = process.env.PORT || 4200;
app.listen(port, () => console.log(`JobPilot API running on ${port}`));
