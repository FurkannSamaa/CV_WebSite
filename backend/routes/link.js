import express from 'express';
import Link from '../models/link.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/links:
 *   get:
 *     summary: Tüm linkleri getir
 *     tags: [Links]
 *     responses:
 *       200:
 *         description: Link listesi
 */
router.get('/', async (req, res) => {
  try {
    const links = await Link.findAll();
    res.json(links);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Bilinmeyen bir hata oluştu' });
    }
  }
});

/**
 * @swagger
 * /api/links:
 *   post:
 *     summary: Yeni link ekle
 *     tags: [Links]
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
 *               url:
 *                 type: string
 *     responses:
 *       201:
 *         description: Oluşturulan link
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, url } = req.body;
    const link = await Link.create({ name, url });
    res.status(201).json(link);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: 'Geçersiz istek' });
    }
  }
});

/**
 * @swagger
 * /api/links/{id}:
 *   put:
 *     summary: Linki güncelle
 *     tags: [Links]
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
 *               url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Güncellenen link
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url } = req.body;
    
    const link = await Link.findByPk(id);
    if (!link) {
      return res.status(404).json({ error: 'Link bulunamadı' });
    }
    
    await link.update({ name, url });
    res.json(link);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: 'Geçersiz istek' });
    }
  }
});

/**
 * @swagger
 * /api/links/{id}:
 *   delete:
 *     summary: Linki sil
 *     tags: [Links]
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
    const link = await Link.findByPk(id);
    
    if (!link) {
      return res.status(404).json({ error: 'Link bulunamadı' });
    }
    
    await link.destroy();
    res.json({ message: 'Link silindi' });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: 'Geçersiz istek' });
    }
  }
});

export default router;