import express from 'express';
import Tag from '../models/tag.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/tags:
 *   get:
 *     summary: Tüm etiketleri getir
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: Etiket listesi
 */
router.get('/', async (req, res) => {
  try {
    const tags = await Tag.findAll();
    res.json(tags);
  } catch (error) {
    handleError(res, error, 'Etiketler getirilirken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/tags:
 *   post:
 *     summary: Yeni etiket ekle
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Oluşturulan etiket
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Geçerli bir etiket adı gereklidir' });
    }

    const tag = await Tag.create({ name });
    res.status(201).json(tag);
  } catch (error) {
    handleError(res, error, 'Etiket oluşturulurken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/tags/{id}:
 *   put:
 *     summary: Etiketi güncelle
 *     tags: [Tags]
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
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Güncellenen etiket
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Geçerli bir etiket adı gereklidir' });
    }

    const tag = await Tag.findByPk(id);
    
    if (!tag) {
      return res.status(404).json({ error: 'Etiket bulunamadı' });
    }

    const updatedTag = await tag.update({ name });
    res.json(updatedTag);
  } catch (error) {
    handleError(res, error, 'Etiket güncellenirken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/tags/{id}:
 *   delete:
 *     summary: Etiketi sil
 *     tags: [Tags]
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
    const tag = await Tag.findByPk(id);
    
    if (!tag) {
      return res.status(404).json({ error: 'Etiket bulunamadı' });
    }

    await tag.destroy();
    res.json({ message: 'Etiket başarıyla silindi' });
  } catch (error) {
    handleError(res, error, 'Etiket silinirken bir hata oluştu');
  }
});

// Enhanced error handler with custom message support
function handleError(res, error, defaultMessage = 'Bir hata oluştu') {
  if (error instanceof Error) {
    console.error(error);
    res.status(400).json({ error: error.message || defaultMessage });
  } else {
    console.error('Bilinmeyen hata:', error);
    res.status(500).json({ error: defaultMessage });
  }
}

export default router;