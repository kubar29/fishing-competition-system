const prisma = require('../prisma/client');

exports.calculateSectorResults = async (roundId, sectorId) => {
    const sector = await prisma.sector.findUnique({
        where: { id: sectorId }
    });

    if (!sector) {
        const error = new Error('Nie znaleziono sektora');
        error.statusCode = 404;
        throw error;
    }

    if (sector.roundId !== roundId) {
        const error = new Error('Sektor nie należy do wybranej tury');
        error.statusCode = 400;
        throw error;
    }

    if (sector.status !== 'READY_FOR_RESULTS') {
    const error = new Error(
        'Sektor nie jest gotowy do generowania wyników! Wszystkie starty w sektorze powinny być zważone lub odpowiednio opisane (DNS, DSQ)'
    );
    error.statusCode = 409;
    throw error;
}

    const starts = await prisma.start.findMany({
        where: {
            roundId,
            sectorId
        },
        include: {
            competitor: true,
            sector: true,
            result: true
        }
    });

    if (starts.length === 0) {
        const error = new Error(
            'Nie można obliczyć wyników. Sektor nie zawiera żadnych startów'
        );
        error.statusCode = 409;
        throw error;
    }

    const invalidStarts = starts.filter(
        (start) => !['WEIGHED', 'DNS', 'DSQ'].includes(start.status)
    );

    if(invalidStarts.length > 0) {
        const error = new Error(
            'Nie można obliczyć wyników. Nie wszystkie starty mają zakończony status.'
        );
        error.statusCode = 409;
        throw error;
    }

    const weighedWithFish = starts.filter(
        (start) => start.status === 'WEIGHED' && start.weight > 0
    );

    const weighedWithoutFish = starts.filter(
        (start) => start.status === 'WEIGHED' && start.weight === 0
    );

    const dnsStarts = starts.filter(
        (start) => start.status === 'DNS'
    );

     const dsqStarts = starts.filter(
        (start) => start.status === 'DSQ'
    );



    const sortedStarts = [...weighedWithFish].sort((a, b) => b.weight - a.weight);

    const calculatedResults = [];
    let i = 0;

    while (i < sortedStarts.length) {
        const currentWeight = sortedStarts[i].weight;
        const sameWeightStarts = [];

        while (
            i < sortedStarts.length &&
            sortedStarts[i].weight === currentWeight
        ) {
            sameWeightStarts.push(sortedStarts[i]);
            i++;
        }

        const startPlace = calculatedResults.length + 1;
        const endPlace = calculatedResults.length + sameWeightStarts.length;
        const averagePlace = (startPlace + endPlace) / 2;

        sameWeightStarts.forEach((start) => {
            const points = averagePlace + start.penaltyPoints;

            calculatedResults.push({
                startId: start.id,
                competitorId: start.competitorId,
                competitor: start.competitor,
                sectorId: start.sectorId,
                sector: start.sector,
                weight: start.weight,
                penaltyPoints: start.penaltyPoints,
                placeInSector: averagePlace,
                sectorPoints: points,
                finalPoints: points
            });
        });
    }

    if (weighedWithoutFish.length > 0) {
        const zeroWeightStartPlace = calculatedResults.length + 1;
        const zeroWeightEndPlace = calculatedResults.length + weighedWithoutFish.length;
        const zeroWeightAveragePlace = (zeroWeightStartPlace + zeroWeightEndPlace) / 2;

        weighedWithoutFish.forEach((start) => {
            const points = zeroWeightAveragePlace + start.penaltyPoints;
            calculatedResults.push({
                startId: start.id,
                competitorId: start.competitorId,
                competitor: start.competitor,
                sectorId: start.sectorId,
                sector: start.sector,
                weight: 0,
                penaltyPoints: start.penaltyPoints,
                placeInSector: zeroWeightAveragePlace,
                sectorPoints: points,
                finalPoints: points
            });
        });
    }

    // Docelowo chcę pobierać liczebność najliczniejszego sektora danej kategorii, według zasad ZOSW
    
    if(sector.capacity === null || sector.capacity <= 0) {
        const error = new Error('Nieznana liczba stanowisk w sektorze!');
        error.statusCode =  409;
        throw error;
    }
    const unclassifiedPoints = sector.capacity + 1;

    dnsStarts.forEach((start) => {
        calculatedResults.push({
            startId: start.id,
                competitorId: start.competitorId,
                competitor: start.competitor,
                sectorId: start.sectorId,
                sector: start.sector,
                weight: null,
                penaltyPoints: start.penaltyPoints,
                placeInSector: null,
                sectorPoints: unclassifiedPoints,
                finalPoints: unclassifiedPoints
        });
    });

    dsqStarts.forEach((start) => {
        calculatedResults.push({
            startId: start.id,
                competitorId: start.competitorId,
                competitor: start.competitor,
                sectorId: start.sectorId,
                sector: start.sector,
                weight: null,
                penaltyPoints: start.penaltyPoints,
                placeInSector: null,
                sectorPoints: unclassifiedPoints,
                finalPoints: unclassifiedPoints
        });
    });

    return calculatedResults;
};

exports.generateSectorResults = async (roundId, sectorId) => {
    const calculatedResults = await exports.calculateSectorResults(roundId, sectorId);

    return prisma.$transaction(async (tx) => {
        const savedResults = [];

        for (const result of calculatedResults) {
            const savedResult = await tx.result.upsert({
                where: {
                    startId: result.startId
                },
                update: {
                    placeInSector: result.placeInSector,
                    sectorPoints: result.sectorPoints,
                    finalPoints: result.finalPoints,
                    status: 'CONFIRMED'
                },
                create: {
                    startId: result.startId,
                    placeInSector: result.placeInSector,
                    sectorPoints: result.sectorPoints,
                    finalPoints: result.finalPoints,
                    status: 'CONFIRMED'
                }
            });
            savedResults.push(savedResult);
        }

        await tx.sector.update({
                where: {
                    id : sectorId
                },
                data: {
                    status: 'FINISHED'
                }
            });

            const roundSectors = await tx.sector.findMany({
                where: {
                    roundId
                },
                select: {
                    status: true
                }
            });

            const allSectorsFinished = roundSectors.every(
                (sector => sector.status === 'FINISHED')
            );

            if (allSectorsFinished) {
                await tx.round.update({
                    where: {
                        id: roundId
                    },
                    data: {
                        status: 'FINISHED'
                    }
                });
            }


        return savedResults;
    }); 
};