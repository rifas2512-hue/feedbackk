const express = require('express');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { sequelize } = require('./config/database');
const User = require('./models/User');
const authRoutes = require('./routes/auth');
const feedbackRoutes = require('./routes/feedback');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://localhost:3000',
  'https://feedfront-virid.vercel.app',
  ...(process.env.FRONTEND_URL || '').split(',').map(origin => origin.trim()).filter(Boolean),
];

const isAllowedOrigin = origin => allowedOrigins.includes(origin) || /^https:\/\/feedfront-[a-z0-9-]+\.vercel\.app$/i.test(origin);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/v1', (req, res) => {
  res.json({
    message: 'Feedback AI API',
    endpoints: ['/api/v1/health', '/api/v1/auth/register', '/api/v1/auth/login', '/api/v1/auth/me', '/api/v1/feedback'],
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

const ensureDemoUser = async () => {
  try {
    const demoUsers = [
      { email: 'admin@example.com', name: 'Admin User', password: 'admin123', role: 'admin' },
      { email: 'student@example.com', name: 'Student User', password: 'student123', role: 'student' },
    ];

    for (const demoUser of demoUsers) {
      const existingUser = await User.findOne({ where: { email: demoUser.email } });

      if (!existingUser) {
        await User.create({
          name: demoUser.name,
          email: demoUser.email,
          password: demoUser.password,
          role: demoUser.role,
        });
        continue;
      }

      const plainTextMatches = existingUser.password === demoUser.password;
      let bcryptMatches = false;

      try {
        bcryptMatches = await existingUser.comparePassword(demoUser.password);
      } catch {
        bcryptMatches = false;
      }

      if (!plainTextMatches && !bcryptMatches) {
        const hashedPassword = await bcrypt.hash(demoUser.password, 10);
        await User.update(
          {
            password: hashedPassword,
            name: demoUser.name,
            role: demoUser.role,
          },
          { where: { email: demoUser.email } }
        );
      } else {
        await User.update(
          {
            name: demoUser.name,
            role: demoUser.role,
          },
          { where: { email: demoUser.email } }
        );
      }
    }

    console.log('✅ Demo users ready: admin@example.com / admin123 | student@example.com / student123');
  } catch (error) {
    console.warn('⚠️ Could not seed demo users:', error.message);
  }
};

const startServer = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await ensureDemoUser();
    console.log('✅ Database connection successful');
  } catch (error) {
    console.warn('⚠️ Database unavailable:', error.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 API running on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
