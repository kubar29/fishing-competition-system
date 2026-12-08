const { UserRole } = require('@prisma/client');
const prisma = require('../prisma/client');

const findCompetitionOrThrow = async (id) =>{
    const competition = await prisma.competition.findUnique({
        where: { id }
    });
    if(!competition) {
        const error = new Error('Nie znaleziono zawodów');
        error.statusCode = 404;
        throw error;
    }
    return competition;
};

const validateCompetitionAccess = (competition, user) => {
    if(user.role === 'ORGANIZER' && user.userId !== competition.organizerId) {
        const error = new Error('Brak dostępu do tych zawodów');
        error.statusCode = 403;
        throw error;
    }
};

const findCompetitionSettingsOrThrow = async (competitionId) => {
    const settings = await prisma.competitionSettings.findUnique({
        where: { competitionId }
    });
    if(!settings) {
        const error = new Error('Stan zawodów nie pozwala na wykonanie tej operacji. Najpierw ukończ etap SETTINGS.');
        error.statusCode = 409;
        throw error;
    }
    return settings;
};

exports.saveCompetitionStructure = async (competitionId, data, user) => {
    const competition = await findCompetitionOrThrow(competitionId);
    validateCompetitionAccess(competition, user);
    const settings = await findCompetitionSettingsOrThrow(competitionId);
    const roundCount = settings.roundCount;

    if(roundCount !== data.rounds.length) {
        const error = new Error('ilość tur jest niezgodna z wcześniejszą deklaracją.');
        error.statusCode = 409;
        throw error;
    }

    const roundsToCreate = data.rounds.map((round, index) => {
            return {
                date: round.date,
                number: index + 1,
                name: 'Tura ' + (index + 1),
                competitionId,
            }
        });
}