const resultService = require('../services/result.service');
const resultCalculationService = require('../services/resultCalculation.service');

const {
    validateIdParam
} = require('../dto/result.dto');

exports.getAllResults = async (req, res) => {
    try {
        const results = await resultService.getAllResults();

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Błąd pobierania wyników'
        });
    }
};

exports.getResultsByCompetitionRoundAndSector = async (req, res) => {
    try {
        const competitionId = validateIdParam(req.params.competitionId);
        const roundId = validateIdParam(req.params.roundId);
        const sectorId = validateIdParam(req.params.sectorId);

        const results =
            await resultService.getResultsByCompetitionRoundAndSector(
                competitionId,
                roundId,
                sectorId
            );

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd pobierania wyników dla sektora'
        });
    }
};

exports.getResultById = async (req, res) => {
    try {
        const id = validateIdParam(req.params.id);

        const result = await resultService.getResultById(id);

        res.json(result);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd pobierania wyniku'
        });
    }
};

exports.getResultsByRoundId = async (req, res) => {
    try {
        const roundId = validateIdParam(req.params.id);

        const results = await resultService.getResultsByRoundId(roundId);

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd pobierania wyników tury'
        });
    }
};

exports.calculateSectorResults = async (req, res) => {
    try {
        const roundId = validateIdParam(req.params.roundId);
        const sectorId = validateIdParam(req.params.sectorId);

        const results = await resultCalculationService.calculateSectorResults(
            roundId,
            sectorId
        );

        res.json(results);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd obliczania wyników sektora'
        });
    }
};

exports.generateSectorResults = async (req, res) => {
    try {
        const roundId = validateIdParam(req.params.roundId);
        const sectorId = validateIdParam(req.params.sectorId);

        const results = await resultCalculationService.generateSectorResults(
            roundId,
            sectorId
        );

        res.status(200).json(results);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd generowania wyników sektora'
        });
    }
};
