const prisma = require('../prisma/client');

const roundInclude = {
    competition: true,
    sectors: true,
    starts: true
};

const findRoundOrThrow = async (id) => {
    const round = await prisma.round.findUnique({
        where: { id },
        include: roundInclude
    });

    if (!round) {
        const error = new Error('Nie znaleziono tury');
        error.statusCode = 404;
        throw error;
    }

    return round;
};


exports.getAllRounds = async () => {
    return await prisma.round.findMany();
};

exports.getRoundById = async (id) => {
    return await findRoundOrThrow(id);
};

