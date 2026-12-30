const express = require('express');
const router = express.Router();

const roundController = require('../controllers/round.controller');


/**
 * @swagger
 * /rounds:
 *   get:
 *     summary: Pobierz wszystkie tury
 *     tags: [Rounds]
 *     responses:
 *       200:
 *         description: Lista tur
 */
router.get('/', roundController.getAllRounds);


/**
 * @swagger
 * /rounds/{id}:
 *   get:
 *     summary: Pobierz turę po ID
 *     tags: [Rounds]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dane tury
 *       404:
 *         description: Nie znaleziono tury
 */
router.get('/:id', roundController.getRoundById);

module.exports = router;