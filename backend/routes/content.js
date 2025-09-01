import express from 'express';
import Content from '../models/content.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/contents:
 *   get:
 *     summary: Tüm içerikleri getir
 *     tags: [Contents]
 *     responses:
 *       200:
 *         description: İçerik listesi
 */
router.get('/', async (req, res) => {
  const contents = await Content.findAll({
    order: [['order', 'ASC']]
  });
  res.json(contents);
});

/**
 * @swagger
 * /api/contents:
 *   post:
 *     summary: Yeni içerik ekle
 *     tags: [Contents]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstTitle:
 *                 type: string
 *               secondTitle:
 *                 type: string
 *               description:
 *                 type: string
 *               titleId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Oluşturulan içerik
 */
router.post('/', authMiddleware, async (req ,res) => {
  try {
    const { firstTitle, secondTitle, description, titleId } = req.body;
    const content = await Content.create({ firstTitle, secondTitle, description, titleId });
    res.status(201).json(content);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/contents/{id}:
 *   put:
 *     summary: İçeriği güncelle
 *     tags: [Contents]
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
 *               firstTitle:
 *                 type: string
 *               secondTitle:
 *                 type: string
 *               description:
 *                 type: string
 *               titleId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Güncellenen içerik
 */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { firstTitle, secondTitle, description, titleId, order } = req.body;
  const content = await Content.findByPk(id);
  if (!content) return res.status(404).json({ error: "Not found" });
  content.firstTitle = firstTitle;
  content.secondTitle = secondTitle;
  content.description = description;
  content.titleId = titleId;
  if (order !== undefined) content.order = order;
  await content.save();
  res.json(content);
});

/**
 * @swagger
 * /api/contents/{id}:
 *   delete:
 *     summary: İçeriği sil
 *     tags: [Contents]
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
    const content = await Content.findByPk(req.params.id);
    if (!content) return res.status(404).json({ error: 'İçerik bulunamadı' });
    await content.destroy();
    res.json({ message: 'İçerik silindi' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;