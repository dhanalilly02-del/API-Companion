
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Synthetic sample data
let users = [
  {
    id: 1,
    name: 'Arun',
    email: 'arun@example.com'
  },
  {
    id: 2,
    name: 'Meena',
    email: 'meena@example.com'
  }
];

// Home endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'API Companion Mock Server is running'
  });
});

// GET request
app.get('/api/users', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Users retrieved successfully',
    data: users
  });
});

// POST request
app.post('/api/users', (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: 'Name and email are required'
    });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser
  });
});
// Slow API endpoint for cancellation testing
app.get('/api/slow', (req, res) => {
  setTimeout(() => {
    res.json({
      success: true,
      message: 'Slow request completed'
    });
  }, 10000);
});

// Invalid endpoint
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

const PORT = 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock API running on port ${PORT}`);
});
