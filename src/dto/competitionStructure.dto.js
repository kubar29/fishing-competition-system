const isValidObject = (value) => {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

const isValidDateOnly = (value) => {
    if(typeof value !== "string"){
        return false;
    }

    if(!/^\d{4}-\d{2}-\d{2}$/.test(value)){
        return false;
    }

    const parseDate = new Date(value);

    if (Number.isNaN(parseDate.getTime())) {
        return false;
    }

    const dateToString = parseDate.toISOString().slice(0, 10);

    return dateToString === value
}

const CATEGORY_RULES = require(
    '../constants/competitorCategories'
);

exports.validateCompetitionStructureDto = ( body = {} ) => {
    const errors = [];

    if(!isValidObject(body)){
        errors.push("Body zapytania musi być obiektem")
        return errors;
    }

    const rounds = body.rounds;

    if(!Array.isArray(rounds)) { 
        errors.push('Rounds musi być tablicą'); 
    } else {
        if(rounds.length < 1) {
            errors.push(
                "Liczba rund musi wynosić co najmniej 1"
            );
        }
        
        rounds.forEach((round, index) => {

            if(!isValidObject(round)){
                errors.push(`Tura ${index + 1} musi być obiektem`)
                return;
            }

            if(!round.date){
                errors.push(`Data rundy ${index + 1} jest wymagana`);
                return;
            }

            if(!isValidDateOnly(round.date)){
                errors.push(`Data rundy ${index + 1} musi mieć prawidłowy format YYYY-MM-DD`)
            }
        });

    }

    const sectors = body.sectors;

    if(!Array.isArray(sectors)) { 
        errors.push('Sectors musi być tablicą'); 
    } else {
        if(sectors.length < 1 || sectors.length > 26 ) {
            errors.push(
                "Liczba sektorów musi mieścić się w przedziale od 1 do 26"
            );
        }

        sectors.forEach((sector, index) => {

            if(!isValidObject(sector)){
                errors.push(`Sektor ${index + 1} muso być obiektem`)
                return;
            }

            if(!sector.category){
                errors.push(`Kategoria sektora ${index + 1} jest wymagana`);
            } else if (typeof sector.category !== "string" || !Object.hasOwn(CATEGORY_RULES, sector.category)){
                errors.push(`Nieprawidłowa kategoria sektora ${index + 1}`);
            }

            if(!sector.name){
                errors.push(`Nazwa sektora ${index + 1} jest wymagana`);
            } else if(typeof sector.name !== "string" || !/^[A-Z]$/.test(sector.name)){
                errors.push(`Nazwa sektora ${index + 1} musi być pojedynczą wielką literą`);
            }
        });
    }

    return errors;
};

exports.mapCompetitionStructureDto = (body) => {
    return{
        rounds: body.rounds.map((round) => {
            return { date: new Date(round.date)};
        }),
        sectors: body.sectors.map((sector) => {
            return { 
                category: sector.category,
                name: sector.name,
            };
        }),
    };
};

