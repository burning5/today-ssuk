const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function register(email, password) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error('이미 등록된 이메일입니다');
    err.name = 'ValidationError';
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      notificationSetting: { create: {} },
    },
  });

  const token = generateToken(user);
  return { token, user: { id: user.id, email: user.email } };
}

async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error('이메일 또는 비밀번호가 올바르지 않습니다');
    err.name = 'ValidationError';
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('이메일 또는 비밀번호가 올바르지 않습니다');
    err.name = 'ValidationError';
    throw err;
  }

  const token = generateToken(user);
  return { token, user: { id: user.id, email: user.email } };
}

function generateToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

module.exports = { register, login };
