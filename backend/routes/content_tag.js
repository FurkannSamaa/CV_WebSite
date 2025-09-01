import express from 'express';
import ContentTag from '../models/content_tag.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/content-tags:
 *   get:
 *     summary: Tüm içerik-etiket ilişkilerini getir
 *     tags: [ContentTags]
 *     responses:
 *       200:
 *         description: İçerik-etiket ilişki listesi
 */
router.get('/', async (req, res) => {
  try {
    const contentTags = await ContentTag.findAll();
    res.json(contentTags);
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

/**
 * @swagger
 * /api/content-tags:
 *   post:
 *     summary: Yeni içerik-etiket ilişkisi ekle
 *     tags: [ContentTags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contentId:
 *                 type: integer
 *               tagId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Oluşturulan ilişki
 *       400:
 *         description: Geçersiz istek
 *       401:
 *         description: Yetkisiz erişim
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { contentId, tagId } = req.body;
    const contentTag = await ContentTag.create({ contentId, tagId });
    res.status(201).json(contentTag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/content-tags/{id}:
 *   put:
 *     summary: İçerik-etiket ilişkisini güncelle
 *     tags: [ContentTags]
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
 *               contentId:
 *                 type: integer
 *               tagId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Güncellenen ilişki
 *       400:
 *         description: Geçersiz istek
 *       401:
 *         description: Yetkisiz erişim
 *       404:
 *         description: İlişki bulunamadı
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { contentId, tagId } = req.body;
    const contentTag = await ContentTag.findByPk(req.params.id);
    if (!contentTag) {
      return res.status(404).json({ error: 'İlişki bulunamadı' });
    }
    await contentTag.update({ contentId, tagId });
    res.json(contentTag);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/content-tags/{id}:
 *   delete:
 *     summary: İçerik-etiket ilişkisini sil
 *     tags: [ContentTags]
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
 *       400:
 *         description: Geçersiz istek
 *       401:
 *         description: Yetkisiz erişim
 *       404:
 *         description: İlişki bulunamadı
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const contentTag = await ContentTag.findByPk(req.params.id);
    if (!contentTag) {
      return res.status(404).json({ error: 'İlişki bulunamadı' });
    }
    await contentTag.destroy();
    res.json({ message: 'İlişki silindi' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;