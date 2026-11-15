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

const validateCompetitionAccess = (competition, user) =>{
    if( 
        user.role === 'ORGANIZER' &&
        competition.organizerId !== user.userId
    ) {
        const error = new Error('Brak dostępu do tych zawodów');
        error.statusCode = 403;
        throw error;
    }
};

exports.getAllCompetitions = async () => {
    return await prisma.competition.findMany();
};

exports.getCompetitionById = async (id) => {
    return await findCompetitionOrThrow(id);
};

exports.createCompetition = async (data, organizerId) => {
    return await prisma.competition.create({
        data:{
            ...data,
            organizerId
        }
    });
};

exports.updateCompetition = async (id, data, user) => {
    const competition = await findCompetitionOrThrow(id);

    validateCompetitionAccess(competition, user);

    const finalStartDate = data.startDate ?? competition.startDate;

    const finalEndDate = data.endDate ?? competition.endDate;

    if (finalEndDate.getTime() < finalStartDate.getTime()) {
    const error = new Error(
        'Data zakończenia zawodów nie może być przed datą rozpoczęcia zawodów'
    );
    error.statusCode = 400;
    throw error;
}

    return await prisma.competition.update({
        where: { id },
        data
    });
};

exports.deleteCompetition = async (id, user) => {
    const competition = await findCompetitionOrThrow(id);

    validateCompetitionAccess(competition, user);

    await prisma.competition.delete({
        where: { id }
    });

    return {
        message: 'Usunięto zawody'
    };
};
exports.getCompetitionStructure = async (competitionId) => {
    const competition = await prisma.competition.findUnique({
        where: { id: competitionId },
        include: {
            rounds: {
                include: {
                    sectors: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                },
                orderBy: {
                    number: 'asc'
                }
            }
        }
    });

    if (!competition) {
        const error = new Error('Nie znaleziono zawodów');
        error.statusCode = 404;
        throw error;
    }

    return {
        competitionId: competition.id,
        competitionName: competition.name,
        rounds: competition.rounds.map((round) => ({
            id: round.id,
            name: round.name,
            number: round.number,
            sectors: round.sectors
        }))
    };
};