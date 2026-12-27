const { UserRole, CompetitionStatus, CompetitionSetupStep, Prisma } = require('@prisma/client');
const prisma = require('../prisma/client');

const findCompetitionOrThrow = async (id, tx) =>{
    const competition = await tx.competition.findUnique({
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
    if(user.role === UserRole.ORGANIZER && user.userId !== competition.organizerId) {
        const error = new Error('Brak dostępu do tych zawodów');
        error.statusCode = 403;
        throw error;
    }
};

const findCompetitionSettingsOrThrow = async (competitionId, tx) => {
    const settings = await tx.competitionSettings.findUnique({
        where: { competitionId }
    });
    if(!settings) {
        const error = new Error('Stan zawodów nie pozwala na wykonanie tej operacji. Najpierw ukończ etap SETTINGS.');
        error.statusCode = 409;
        throw error;
    }
    return settings;
};

const validateSectorNames = (sectors) => {

    const allowedSectorNames = [];
    for(let i = 0; i < sectors.length; i++ ){
        allowedSectorNames.push(String.fromCharCode(65 + i));
    }

    const sectorNames = sectors.map((sector) => sector.name);

    sectorNames.forEach((sectorName) => {
        if(!allowedSectorNames.includes(sectorName)) {
            const error = new Error(`nazwa sektora ${sectorName} jest nieprawidłowa!`);
            error.statusCode = 400;
            throw error;
        }
    });

    const uniqueNames = new Set(sectorNames);

    if( uniqueNames.size !== sectorNames.length) {
        const error = new Error('Nazwa sektora nie może się powtarzać!');
        error.statusCode = 400;
        throw error;
    }
};

const validateStructureModification = async (competition, tx) => {
    if(competition.status !== CompetitionStatus.DRAFT){
        const error = new Error('Zawody nie są już  na etapie tworzenia, modyfikacja rund i sektorów jest niemożliwa.');
        error.statusCode = 409;
        throw error;
    }
    if(competition.setupStep !== CompetitionSetupStep.STRUCTURE && competition.setupStep !== CompetitionSetupStep.PARTICIPANTS){
        const error = new Error('Aktualny etap konfiguracji nie pozwala na modyfikację struktury zawodów');
        error.statusCode = 409;
        throw error;
    }

    const participantsCount = await tx.competitionEntry.count({
        where: {
            competitionId: competition.id 
        }
    });

    if(participantsCount > 0){
        const error = new Error('Zawodnicy zostali już dodani do zawodów. Aktualny etap konfiguracji nie pozwala na modyfikację struktury zawodów');
        error.statusCode = 409;
        throw error;
    }

    const startsCount = await tx.start.count({
        where: {
            round: {
                competitionId: competition.id
            }
        }
    });

    if(startsCount > 0){
        const error = new Error('Starty zawodników zostały już dodane do zawodów. Aktualny etap konfiguracji nie pozwala na modyfikację struktury zawodów');
        error.statusCode = 409;
        throw error;
    }

    const sectorJudgesCount = await tx.sectorJudge.count({
        where: {
            sector: {
                round: {
                    competitionId: competition.id
                }
            }
        }
    });

    if(sectorJudgesCount > 0){
        const error = new Error('Sędziowie zostali już przypisani do sektorów. Aktualny etap konfiguracji nie pozwala na modyfikację struktury zawodów');
        error.statusCode = 409;
        throw error;
    }

    const judgeInvitesCount = await tx.judgeInvite.count({
        where: {
            sector: {
                round: {
                    competitionId: competition.id
                }
            }
        }
    });

    if(judgeInvitesCount > 0){
        const error = new Error('Zaproszenia zostały już wysłane do sędziów. Aktualny etap konfiguracji nie pozwala na modyfikację struktury zawodów');
        error.statusCode = 409;
        throw error;
    }
};

const validateRoundDates = (rounds, competition) => {
    const normalizedStartDate = new Date(competition.startDate)
    normalizedStartDate.setUTCHours(0, 0, 0, 0);
    const normalizedEndDate = new Date(competition.endDate)
    normalizedEndDate.setUTCHours(0, 0, 0, 0);

    rounds.forEach((round, index) => {
        const normalizedRoundDate = new Date(round.date)
        normalizedRoundDate.setUTCHours(0, 0, 0, 0);
        if( normalizedRoundDate < normalizedStartDate || normalizedRoundDate > normalizedEndDate){
            const error = new Error(`Data rundy ${index + 1} musi mieścić sie między początkiem a końcem zawodów!`);
            error.statusCode = 400;
            throw error;
        }
    });
}

exports.saveCompetitionStructure = async (competitionId, data, user) => {
    
    const maxAttempts = 3;
    let attempt = 0;

    while(attempt < maxAttempts){
        attempt++;
        try {
            return await prisma.$transaction(async (tx) => {

                const competition = await findCompetitionOrThrow(competitionId, tx);
                validateCompetitionAccess(competition, user);

                await validateStructureModification(competition, tx)

                const settings = await findCompetitionSettingsOrThrow(competitionId, tx);
                const roundCount = settings.roundCount;

                if(roundCount !== data.rounds.length) {
                    const error = new Error('Liczba tur jest niezgodna z ustawieniami zawodów');
                    error.statusCode = 409;
                    throw error;
                }

                validateRoundDates(data.rounds, competition);

                const roundsToCreate = data.rounds.map((round, index) => {
                        return {
                            date: round.date,
                            number: index + 1,
                            name: 'Tura ' + (index + 1),
                            competitionId,
                        };
                }); 

                validateSectorNames(data.sectors);

                const sectorsTemplate = data.sectors.map((sector) => {
                    return{
                        name: sector.name,
                        category: sector.category,
                    }
                });

                await tx.round.deleteMany({
                    where: {
                        competitionId
                    }
                });

                const createdRounds = [];

                for(const round of roundsToCreate){
                    const createdRound = await tx.round.create({
                        data: {
                            ...round,
                            sectors: {
                                create: sectorsTemplate
                            }
                        },
                        include: {
                            sectors: true
                        } 
                    })
                    createdRounds.push(createdRound);
                }

                const updatedCompetition = await tx.competition.update({
                    where: {
                        id: competitionId
                    },
                    data: {
                        setupStep: CompetitionSetupStep.PARTICIPANTS
                    }
                })

                return {
                    competitionId,
                    setupStep: updatedCompetition.setupStep,
                    rounds: createdRounds
                };
            }, {
                isolationLevel: Prisma.TransactionIsolationLevel.Serializable
            });

        } catch(error){
            if(error.code === 'P2034' && attempt < maxAttempts){
                continue;
            }
            throw error;
        }
    }
}