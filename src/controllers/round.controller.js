const roundService = require('../services/round.service');
const { validateIdParam } = require('../validators/id.validator');

exports.getAllRounds = async (req, res) => {
    try {
        const rounds = await roundService.getAllRounds();

        res.json(rounds);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Błąd pobierania tur'
        });
    }
};

exports.getRoundById = async (req, res) => {
    try {
        const id = validateIdParam(req.params.id);

        const round = await roundService.getRoundById(id);

        res.json(round);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode 
                ? error.message
                : 'Błąd pobierania tury'
        });
    }
};