import express from 'express';
import Title from '../models/title.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();


/**
 * @swagger
 * /api/titles:
 *   get:
 *     summary: Tüm başlıkları getir
 *     tags: [Titles]
 *     responses:
 *       200:
 *         description: Başlık listesi
 */
router.get('/', async (req, res) => {
  try {
    const titles = await Title.findAll({
      order: [['order', 'ASC']]  // Sıralı getir
    });
    res.json(titles);
  } catch (error) {
    handleError(res, error, 'Başlıklar getirilirken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/titles:
 *   post:
 *     summary: Yeni başlık ekle
 *     tags: [Titles]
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
 *         description: Oluşturulan başlık
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Geçerli bir başlık adı gereklidir' });
    }

    // Son sıraya ekle
    const count = await Title.count();
    const title = await Title.create({ 
      name, 
      order: count 
    });
    
    res.status(201).json(title);
  } catch (error) {
    handleError(res, error, 'Başlık oluşturulurken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/titles/{id}:
 *   put:
 *     summary: Başlığı güncelle
 *     tags: [Titles]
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
 *         description: Güncellenen başlık
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Geçerli bir başlık adı gereklidir' });
    }

    const title = await Title.findByPk(id);
    
    if (!title) {
      return res.status(404).json({ error: 'Başlık bulunamadı' });
    }

    const updatedTitle = await title.update({ name });
    res.json(updatedTitle);
  } catch (error) {
    handleError(res, error, 'Başlık güncellenirken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/titles/{id}:
 *   delete:
 *     summary: Başlığı sil
 *     tags: [Titles]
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
    const title = await Title.findByPk(id);
    
    if (!title) {
      return res.status(404).json({ error: 'Başlık bulunamadı' });
    }

    await title.destroy();
    
    // Sıralamayı yeniden düzenle
    await reorderTitles();
    
    res.json({ message: 'Başlık başarıyla silindi' });
  } catch (error) {
    handleError(res, error, 'Başlık silinirken bir hata oluştu');
  }
});

/**
 * @swagger
 * /api/titles/order:
 *   post:
 *     summary: Başlık sırasını güncelle
 *     tags: [Titles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               order:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Başlık sırası güncellendi
 */
router.post('/order', authMiddleware, async (req, res) => {
  try {
    const { order } = req.body;

    if (!Array.isArray(order)) {
      return res.status(400).json({ error: 'Geçerli bir sıra dizisi gereklidir' });
    }

    const transaction = await Title.sequelize?.transaction();
    
    try {
      for (let i = 0; i < order.length; i++) {
        await Title.update(
          { order: i },
          { where: { id: order[i] }, transaction }
        );
      }
      
      await transaction?.commit();
      res.json({ success: true });
    } catch (error) {
      await transaction?.rollback();
      throw error;
    }
  } catch (error) {
    handleError(res, error, 'Başlık sırası güncellenirken bir hata oluştu');
  }
});

// Yardımcı fonksiyonlar
async function reorderTitles() {
  const titles = await Title.findAll({ order: [['order', 'ASC']] });
  for (let i = 0; i < titles.length; i++) {
    await titles[i].update({ order: i });
  }
}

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