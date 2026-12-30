const prisma = require('../prisma/client');

const sectorInclude = {
    round: true,
    starts: true
};

const findSectorOrThrow = async (id) => {
    const sector = await prisma.sector.findUnique({
        where: { id },
        include: sectorInclude
    });

    if (!sector) {
        const error = new Error('Nie znaleziono sektora');
        error.statusCode = 404;
        throw error;
    }

    return sector;
};


exports.getAllSectors = async () => {
    return await prisma.sector.findMany();
};

exports.getSectorById = async (id) => {
    return await findSectorOrThrow(id);
};

