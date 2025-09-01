import express from 'express';
import ProfileDetail from '../models/profile_detail.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();


/**
 * @swagger
 * /api/profile-details:
 *   get:
 *     summary: Tüm profilleri getir
 *     tags: [ProfileDetails]
 *     responses:
 *       200:
 *         description: Profil listesi
 */
router.get('/', async (req, res) => {
  try {
    const profiles = await ProfileDetail.findAll();
    res.json(profiles);
  } catch (error) {
    handleError(res, error);
  }
});

/**
 * @swagger
 * /api/profile-details:
 *   post:
 *     summary: Yeni profil ekle
 *     tags: [ProfileDetails]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               jobTitle:
 *                 type: string
 *               photo:
 *                 type: string
 *     responses:
 *       201:
 *         description: Oluşturulan profil
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { fullName, jobTitle, photo } = req.body;

    if (!fullName || !jobTitle ) {
      return res.status(400).json({ error: 'Tüm alanlar zorunludur' });
    }

    const profile = await ProfileDetail.create({ 
      fullName, 
      jobTitle, 
      photo 
    });
    
    res.status(201).json(profile);
  } catch (error) {
    handleError(res, error);
  }
});

/**
 * @swagger
 * /api/profile-details/{id}:
 *   put:
 *     summary: Profili güncelle
 *     tags: [ProfileDetails]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               jobTitle:
 *                 type: string
 *               photo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Güncellenen profil
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, jobTitle, photo } = req.body;

    if (!fullName || !jobTitle ) {
      return res.status(400).json({ error: 'Tüm alanlar zorunludur' });
    }

    const profile = await ProfileDetail.findByPk(id);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profil bulunamadı' });
    }

    await profile.update({ fullName, jobTitle, photo });
    res.json(profile);
  } catch (error) {
    handleError(res, error);
  }
});

/**
 * @swagger
 * /api/profile-details/{id}:
 *   delete:
 *     summary: Profili sil
 *     tags: [ProfileDetails]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Silme mesajı
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await ProfileDetail.findByPk(id);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profil bulunamadı' });
    }

    await profile.destroy();
    res.json({ message: 'Profil silindi' });
  } catch (error) {
    handleError(res, error);
  }
});

// Helper function for error handling
function handleError(res, error) {
  if (error instanceof Error) {
    res.status(400).json({ error: error.message });
  } else {
    res.status(500).json({ error: 'Beklenmeyen bir hata oluştu' });
  }
}

export default router;