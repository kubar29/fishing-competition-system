const competitionStructureService = require('../services/competitionStructure.service');

const {
    validateCompetitionStructureDto,
    mapCompetitionStructureDto
} = require('../dto/competitionStructure.dto');

const { validateIdParam } = require('../dto/competition.dto');

exports.saveCompetitionStructure = async (req, res) => {
    try {
        const competitionId = validateIdParam(req.params.id);

        const errors = validateCompetitionStructureDto(req.body);

        if (errors.length > 0){
            return res.status(400).json({
                message: 'Błędne dane wejściowe',
                errors
            });
        }

        const data = mapCompetitionStructureDto(req.body);

        const structure = 
            await competitionStructureService.saveCompetitionStructure(
                competitionId,
                data, 
                req.user
            );

        return res.status(200).json(structure);
    } catch (error) {
        console.error(error);
        res.status(error.statusCode || 500).json({
            message: error.statusCode 
                ? error.message
                : 'Błąd zapisywania struktury zawodów'

        });
    }
};