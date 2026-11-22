const prisma = require('../prisma/client');
const findCompetitionOrThrow = async (id) => {
    const competition = await prisma.competition.findUnique({
        where: { id }
    });

    if (!competition) {
        const error = new Error('Nie znaleziono zawodów');
        error.statusCode = 404;
        throw error;
    }

    return competition;
};

const validCompetitionAccess = (competition, user) => {
    if(
        user.role === 'ORGANIZER'&&
        competition.organizerId !== user.userId
    ) {

        const error = new Error('Brak dostępu do tych zawodów');
        error.statusCode = 403;
        throw error;
    }
};

exports.saveCompetitionSettings = async (competitionId, data, user) => {
    const competition = await findCompetitionOrThrow(competitionId);
    validCompetitionAccess(competition, user);

    const shouldMoveToStructure =
        competition.setupStep === 'BASIC_INFO' ||
        competition.setupStep === 'SETTINGS';

    return await prisma.$transaction(async (tx) => {
        const settings = await tx.competitionSettings.upsert({
            where: {
                competitionId
            },
            update: {
                roundCount: data.roundCount,
                assignmentMode: data.assignmentMode
            },
            create: {
                competitionId,
                roundCount: data.roundCount,
                assignmentMode: data.assignmentMode
            }

        });

        if(shouldMoveToStructure) {
            await tx.competition.update({
                where: {
                    id: competitionId
                },
                data: {
                    setupStep: 'STRUCTURE'
                }
            });
        }

        return settings;
    });
};