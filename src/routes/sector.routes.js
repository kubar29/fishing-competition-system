const express = require('express');
const router = express.Router();

const sectorController = require('../controllers/sector.controller');



/**
 * @swagger
 * /sectors:
 *   get:
 *     summary: Pobierz wszystkie sektory
 *     tags: [Sectors]
 *     responses:
 *       200:
 *         description: Lista sektorów
 */
router.get('/', sectorController.getAllSectors);

/**
 * @swagger
 * /sectors/{id}:
 *   get:
 *     summary: Pobierz sektor po ID
 *     tags: [Sectors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dane sektora
 *       404:
 *         description: Nie znaleziono sektora
 */
router.get('/:id', sectorController.getSectorById);

module.exports = router;