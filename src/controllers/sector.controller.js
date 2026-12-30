const sectorService = require('../services/sector.service');

const { validateIdParam } = require('../validators/id.validator');

exports.getAllSectors = async (req, res) => {
    try {
        const sectors = await sectorService.getAllSectors();

        res.json(sectors);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Błąd pobierania sektorów'
        });
    }
};

exports.getSectorById = async (req, res) => {
    try {
        const id = validateIdParam(req.params.id);

        const sector = await sectorService.getSectorById(id);

        res.json(sector);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd pobierania sektora'
        });
    }
};
