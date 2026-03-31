import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import containerRoutes from './routes/containers.js';
import trackRoutes from './routes/track.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/containers', containerRoutes);
app.use('/api/track', trackRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
