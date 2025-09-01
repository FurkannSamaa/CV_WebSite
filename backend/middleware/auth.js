import jwt from 'jsonwebtoken';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    // Token yoksa login sayfasına yönlendir
    return res.redirect('/admin/login');
  }

  jwt.verify(token, 'ibofuckyourass', (err, decoded) => {
    if (err) {
      // Token süresi dolduysa veya geçersizse
      return res.redirect('/admin/login');
    }
    req.user = decoded;
    next();
  });
};

export default authenticateToken;
