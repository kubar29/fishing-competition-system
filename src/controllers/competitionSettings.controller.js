const competitionSettingsService = require('../services/competitionSettings.service');

const {
    validateCompetitionSettingsDto,
    mapCompetitionSettingsDto
} = require('../dto/competitionSettings.dto');

const { validateIdParam } = require('../dto/competition.dto');

exports.saveCompetitionSettings = async (req, res) => {

    try {
        const id = validateIdParam(req.params.id);

        const errors = validateCompetitionSettingsDto(req.body);

        if (errors.length > 0) {
            return res.status(400).json({
                message: 'Błędne dane wejściowe',
                errors
            });
            }

        const data = mapCompetitionSettingsDto(req.body);

        const settings = 
            await competitionSettingsService.saveCompetitionSettings(
                id,
                data,
                req.user
            );
        
        res.json(settings);
    } catch (error) {
        console.error(error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Błąd zapisywania ustawień zawodów'
        });

    }
};