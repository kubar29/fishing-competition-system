const CATEGORY_RULES = require(
    '../constants/competitorCategories'
);

exports.validateCompetitionStructureDto = (
    body = {},
    expectedRoundCount
) => {
    const errors = [];

    const rounds = body.rounds;

    if(!Array.isArray(rounds)) { 
        errors.push('Rounds musi być tablicą'); 
    } else {
        if(rounds.length !== expectedRoundCount) {
            errors.push(
                `Liczba rund musi wynosić ${expectedRoundCount}`
            );
        }
        
        rounds.forEach((round, index) => {
            if(!round.date){
                errors.push(`Data rundy ${index + 1} jest wymagana`);
                return;
            }

            const parsedData = new Date(round.date);

            if (Number.isNaN(parsedData.getTime())) {
                errors.push(`Data rundy ${index +1} jest nieprawidłowa`);
            }

        });

    }

    const sectors = body.sectors;

    if(!Array.isArray(sectors)) { 
        errors.push('Sectors musi być tablicą'); 
    } else {
        if(sectors.length === 0) {
            errors.push(
                `Liczba sektorów musi wynosić co najmniej 1`
            );
        }

        sectors.forEach((sector, index) => {
            if(!sector.category){
                errors.push(`Kategoria sektora ${index + 1} jest wymagana`);
                return;
            }

            if(!Object.hasOwn(CATEGORY_RULES, sector.category)){
                errors.push(`Nieprawidłowa kategoria sektora ${index + 1}`);
            }
        });
    }

    return errors;
};

exports.mapCompetitionStructureDto = (body) => {
    return{
        rounds: body.rounds.map((round) => {
            return { date: round.date };
        }),
        sectors: body.sectors.map((sector) => {
            return { category: sector.category};
        }),
    };
};

