const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

const competitionController = require('../controllers/competition.controller')
const competitionSettingsController = require('../controllers/competitionSettings.controller');

/**
 * @swagger
 * /competitions:
 *   get:
 *     summary: Pobierz wszystkie zawody
 *     tags: [Competitions]
 *     responses:
 *       200:
 *         description: Lista zawodów
 */
router.get('/', competitionController.getAllCompetitions);

router.get('/:id/structure', competitionController.getCompetitionStructure);

/**
 * @swagger
 * /competitions/{id}:
 *   get:
 *     summary: Pobierz zawody po ID
 *     tags: [Competitions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Szczegóły zawodów
 *       404:
 *         description: Nie znaleziono zawodów
 */
router.get('/:id', competitionController.getCompetitionById);



/**
 * @swagger
 * /competitions:
 *   post:
 *     summary: Utwórz zawody
 *     tags: [Competitions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - startDate
 *               - endDate
 *               - venue
 *             properties:
 *               name:
 *                 type: string
 *                 example: Puchar Jesieni
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-11-20T08:00:00.000Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-11-20T15:00:00.000Z
 *               venue:
 *                 type: string
 *                 example: Grodzisk Mazowiecki
 *               rank:
 *                 type: string
 *                 enum: [FRIENDLY, CLUB, DISTRICT, GPP]
 *                 example: CLUB
 *               description:
 *                 type: string
 *                 example: Zawody klubowe
 *     responses:
 *       201:
 *         description: Utworzono zawody
 *       400:
 *         description: Błędne dane wejściowe
 *       401:
 *         description: Brak autoryzacji
 *       403:
 *         description: Brak uprawnień
 */
router.post(
    '/',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    competitionController.createCompetition
);

/**
 * @swagger
 * /competitions/{id}/settings:
 *   put:
 *     summary: Zapisz ustawienia zawodów
 *     tags: [Competitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID zawodów
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roundCount
 *               - assignmentMode
 *             properties:
 *               roundCount:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               assignmentMode:
 *                 type: string
 *                 enum: [DRAW, MANUAL]
 *                 example: DRAW
 *     responses:
 *       200:
 *         description: Ustawienia zawodów zapisane
 *       400:
 *         description: Błędne dane wejściowe
 *       401:
 *         description: Brak autoryzacji
 *       403:
 *         description: Brak dostępu do zawodów
 *       404:
 *         description: Nie znaleziono zawodów
 */
router.put(
    '/:id/settings',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    competitionSettingsController.saveCompetitionSettings
);

/**
 * @swagger
 * /competitions/{id}:
 *   put:
 *     summary: Aktualizuj zawody
 *     tags: [Competitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID zawodów
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Puchar Jesieni 2026
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-11-21T08:00:00.000Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-11-21T15:00:00.000Z
 *               venue:
 *                 type: string
 *                 example: Grodzisk Mazowiecki
 *               rank:
 *                 type: string
 *                 enum: [FRIENDLY, CLUB, DISTRICT, GPP]
 *                 example: DISTRICT
 *               description:
 *                 type: string
 *                 example: Zaktualizowany opis zawodów
 *     responses:
 *       200:
 *         description: Zawody zaktualizowane
 *       400:
 *         description: Błędne dane wejściowe
 *       401:
 *         description: Brak autoryzacji
 *       403:
 *         description: Brak uprawnień
 *       404:
 *         description: Nie znaleziono zawodów
 */
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    competitionController.updateCompetition
);

/**
 * @swagger
 * /competitions/{id}:
 *   delete:
 *     summary: Usuń zawody
 *     tags: [Competitions]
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
 *         description: Zawody usunięte
 *       404:
 *         description: Nie znaleziono zawodów
 *       403:
 *         description: Brak uprawnień
 */
router.delete(
    '/:id',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    competitionController.deleteCompetition
);

module.exports = router;