const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const app = express();
const dotenv = require('dotenv')
const PORT = process.env.PORT||5000;
require('dotenv').config()
// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_DB, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Schema
const { Schema } = mongoose;

const contactSchema = new Schema({
  name: String,
  phone: Number,
  email: String,
  subject: String,
  message: String
});

const Contact = mongoose.model('Contact', contactSchema);

// Contact Route
app.post('/api/contact', async (req, res) => {
  const { name, phone, email, subject, message } = req.body;

  if (!name || !phone || !email) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  try {
    // Save to MongoDB
    const newContact = new Contact({ name, phone, email, subject, message });
    await newContact.save();

    // Set up nodemailer transporter
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'sachinhealthcare7@gmail.com',      
        pass: 'nqtb tduj bedq zxmt'           
      }
    });

    // Email options
    let mailOptions = {
      from: email,
      to: 'sachinhealthcare7@gmail.com',  
      subject: subject || 'New Contact Form Message',
      html: `
        <h3>Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong> ${message}</p>
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Message sent and saved successfully!' });

  } catch (err) {
    console.error('Error in /api/contact:', err);
    res.status(500).json({ error: 'Failed to send message or save to database.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
