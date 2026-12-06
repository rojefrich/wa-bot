const express = require('express');
const axios = require('axios');
require('dotenv').config();
const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'botku123';
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

// 1. VERIFIKASI WEBHOOK
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK VERIFIED!');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 2. TERIMA PESAN MASUK
app.post('/webhook', async (req, res) => {
  res.sendStatus(200);

  const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!message) return;

  const from = message.from;
  const text = message.text?.body;
  console.log(`Pesan dari ${from}: ${text}`);

  // 3. LOGIKA BOTNYA
  let reply = '';
  if (text.toLowerCase().includes('halo')) {
    reply = 'Halo juga! Mau tanya apa? Ketik 1 untuk Harga, 2 untuk Alamat';
  } else if (text === '1') {
    reply = 'Harga kita mulai 50rb kak!';
  } else {
    reply = `Kamu kirim: "${text}". Coba ketik "halo"`;
  }

  // 4. KIRIM BALASAN
  await axios.post(
    `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      to: from,
      text: { body: reply }
    },
    { headers: { Authorization: `Bearer ${ACCESS_TOKEN}` } }
  );
});

app.listen(3000, () => console.log('Bot jalan di port 3000'));