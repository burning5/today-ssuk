function errorHandler(err, req, res, next) {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'NotFoundError') {
    return res.status(404).json({ error: err.message });
  }

  if (err.name === 'ForbiddenError') {
    return res.status(403).json({ error: err.message });
  }

  if (err.name === 'PremiumRequired') {
    return res.status(403).json({ error: err.message, code: 'PREMIUM_REQUIRED' });
  }

  res.status(500).json({ error: '서버 오류가 발생했습니다' });
}

module.exports = errorHandler;
