const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

const resultController = require('../controllers/result.controller');



/**
 * @swagger
 * /results:
 *   get:
 *     summary: Pobierz wszystkie wyniki
 *     tags: [Results]
 *     responses:
 *       200:
 *         description: Lista wyników
 */
router.get('/', resultController.getAllResults);

/**
 * @swagger
 * /results/competition/{competitionId}/round/{roundId}/sector/{sectorId}:
 *   get:
 *     summary: Pobierz wyniki dla sektora w wybranej turze i zawodach
 *     tags: [Results]
 *     parameters:
 *       - in: path
 *         name: competitionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID zawodów
 *       - in: path
 *         name: roundId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID tury
 *       - in: path
 *         name: sectorId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID sektora
 *     responses:
 *       200:
 *         description: Lista wyników dla wskazanego sektora
 *       404:
 *         description: Nie znaleziono zawodów, tury lub sektora
 */
router.get(
    '/competition/:competitionId/round/:roundId/sector/:sectorId',
    resultController.getResultsByCompetitionRoundAndSector
);

/**
 * @swagger
 * /results/round/{id}:
 *   get:
 *     summary: Pobierz wyniki dla wybranej tury
 *     tags: [Results]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista wyników tury
 *       404:
 *         description: Nie znaleziono tury
 */
router.get('/round/:id', resultController.getResultsByRoundId);

/**
 * @swagger
 * /results/calculate/round/{roundId}/sector/{sectorId}:
 *   get:
 *     summary: Oblicz wyniki sektora bez zapisywania do bazy
 *     tags: [Results]
 *     parameters:
 *       - in: path
 *         name: roundId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: sectorId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Obliczone wyniki sektora
 *       404:
 *         description: Nie znaleziono tury lub sektora
 */
router.get(
    '/calculate/round/:roundId/sector/:sectorId',
    resultController.calculateSectorResults
);


/**
 * @swagger
 * /results/generate/round/{roundId}/sector/{sectorId}:
 *   post:
 *     summary: Wygeneruj i zapisz wyniki sektora
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roundId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: sectorId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Wyniki sektora zostały wygenerowane lub przeliczone
 *       404:
 *         description: Nie znaleziono tury lub sektora
 *       403:
 *         description: Brak uprawnień
 */
router.post(
    '/generate/round/:roundId/sector/:sectorId',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    resultController.generateSectorResults
);

/**
 * @swagger
 * /results/{id}:
 *   get:
 *     summary: Pobierz wynik po ID
 *     tags: [Results]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dane wyniku
 *       404:
 *         description: Nie znaleziono wyniku
 */
router.get('/:id', resultController.getResultById);



module.exports = router;