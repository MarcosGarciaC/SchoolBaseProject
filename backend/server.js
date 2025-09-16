import express from 'express';
import cors from 'cors';

// app confi
const app = express();
app.use(cors());

app.get('/', (req, res) => {
  res.send('Server is working!');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});