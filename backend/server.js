const express = require('express');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const cors = require('cors');
const auth = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/task')


const app = express();

dotenv.config();
connectDB(process.env.MONGO_URI);

app.use(express.json());

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
}))


app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on PORT ${PORT}`));
