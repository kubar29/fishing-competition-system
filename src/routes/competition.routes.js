const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

const competitionController = require('../controllers/competition.controller')
const competitionSettingsController = require('../controllers/competitionSettings.controller');
const competitionStructureController = require('../controllers/competitionStructure.controller');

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
 * /competitions/{id}/structure:
 *   put:
 *     summary: Zapisz strukturę zawodów
 *     description: >
 *       Tworzy lub zastępuje strukturę tur i sektorów zawodów.
 *       Liczba tur musi być zgodna z ustawieniami zawodów.
 *       Struktura sektorów jest identyczna dla wszystkich tur.
 *       Po zapisaniu struktury kreator przechodzi do etapu PARTICIPANTS.
 *     tags: [Competitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID zawodów
 *         example: 5
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rounds
 *               - sectors
 *             properties:
 *               rounds:
 *                 type: array
 *                 minItems: 1
 *                 description: Lista tur zawodów
 *                 items:
 *                   type: object
 *                   required:
 *                     - date
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: '2027-06-12'
 *               sectors:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 26
 *                 description: >
 *                   Wspólna struktura sektorów dla wszystkich tur.
 *                   Nazwy muszą stanowić kolejne wielkie litery
 *                   alfabetu, rozpoczynając od A, bez duplikatów.
 *                 items:
 *                   type: object
 *                   required:
 *                     - name
 *                     - category
 *                   properties:
 *                     name:
 *                       type: string
 *                       pattern: '^[A-Z]$'
 *                       example: A
 *                     category:
 *                       type: string
 *                       enum: [OPEN, SENIOR, WOMAN, U25, U20, U15, MASTER55, MASTER65]
 *                       example: SENIOR
 *           example:
 *             rounds:
 *               - date: '2027-06-12'
 *               - date: '2027-06-13'
 *             sectors:
 *               - name: A
 *                 category: SENIOR
 *               - name: B
 *                 category: SENIOR
 *               - name: C
 *                 category: U20
 *     responses:
 *       200:
 *         description: Struktura zawodów została zapisana
 *       400:
 *         description: Nieprawidłowe dane wejściowe
 *       401:
 *         description: Brak lub nieprawidłowy token autoryzacyjny
 *       403:
 *         description: Brak uprawnień do modyfikacji zawodów
 *       404:
 *         description: Nie znaleziono zawodów
 *       409:
 *         description: >
 *           Aktualny stan zawodów nie pozwala na zapisanie struktury
 *           lub liczba tur jest niezgodna z ustawieniami.
 *       500:
 *         description: Wewnętrzny błąd serwera
 */
router.put(
    '/:id/structure',
    authMiddleware,
    roleMiddleware('ADMIN', 'ORGANIZER'),
    competitionStructureController.saveCompetitionStructure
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