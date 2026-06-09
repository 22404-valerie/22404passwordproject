const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/passgen';
const FILE_PATH = path.join(__dirname, 'passwords.json');

app.use(cors());
app.use(express.json());

// proverk za bazata ili lokalen fail
let useLocalFile = false;

// opit za vruzka s MongoDB s timeout 2 sekundi
mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
  .then(() => {
    console.log('Uspeshna vruzka s MongoDB!');
  })
  .catch(err => {
    console.log('Mongoose error, preminavame na lokalniqt fail (passwords.json)');
    useLocalFile = true;
  });

// shema za MongoDB
const PasswordSchema = new mongoose.Schema({
  label: { type: String, required: true },
  username: { type: String, default: '' },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Password = mongoose.model('Password', PasswordSchema);

// funkcii za rabota s lokalniq fail (fallback)
function readLocal() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      return [];
    }
    const data = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Greshka pri chetene na fail:', err);
    return [];
  }
}

function writeLocal(data) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Greshka pri zapis vuv fail:', err);
  }
}

// API routes

// vzimane na vsichki paroli
app.get('/api/passwords', async (req, res) => {
  if (useLocalFile) {
    // chetem ot lokalniq fail
    const data = readLocal();
    // sortirame gi po data (ot nai-novite)
    const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(sorted);
  }

  try {
    const passwords = await Password.find().sort({ createdAt: -1 });
    res.json(passwords);
  } catch (err) {
    res.status(500).json({ error: 'Greshka pri vzimane na paroli' });
  }
});

// zapisvame parola
app.post('/api/passwords', async (req, res) => {
  const { label, username, password } = req.body;
  if (!label || !password) {
    return res.status(400).json({ error: 'Lipsvat zaduljitelni poleta!' });
  }

  if (useLocalFile) {
    // zapisvame lokalno vuv faila
    const data = readLocal();
    const newItem = {
      _id: Date.now().toString(),
      label,
      username: username || '',
      password,
      createdAt: new Date().toISOString()
    };
    data.push(newItem);
    writeLocal(data);
    return res.status(201).json(newItem);
  }

  try {
    const newPassword = new Password({ label, username, password });
    await newPassword.save();
    res.status(201).json(newPassword);
  } catch (err) {
    res.status(500).json({ error: 'Greshka pri zapis na parola' });
  }
});

// triene na parola
app.delete('/api/passwords/:id', async (req, res) => {
  const { id } = req.params;

  if (useLocalFile) {
    // triem ot lokalniq fail
    let data = readLocal();
    data = data.filter(item => item._id !== id);
    writeLocal(data);
    return res.json({ message: 'Parolata e iztrita uspeshno' });
  }

  try {
    await Password.findByIdAndDelete(id);
    res.json({ message: 'Parolata e iztrita uspeshno' });
  } catch (err) {
    res.status(500).json({ error: 'Greshka pri triene na parola' });
  }
});

// startirane na backend servera
app.listen(PORT, () => {
  console.log(`Backend serverut raboti na port ${PORT}`);
});
