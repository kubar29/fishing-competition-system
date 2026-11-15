const allowedRanks = ['FRIENDLY', 'CLUB', 'DISTRICT', 'GPP'];
exports.validateIdParam = (id) => {
    const parsedId = Number(id);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
        const error = new Error('Nieprawidłowe ID');
        error.statusCode = 400;
        throw error;
    }

    return parsedId;
};

exports.validateCreateCompetitionDto = (body = {}) => {
    const errors = [];

    if (!body.name) {
        errors.push('Nazwa zawodów jest wymagana');
    }

    if (!body.startDate) {
        errors.push('Data rozpoczęcia zawodów jest wymagana');
    }

    if (!body.endDate) {
        errors.push('Data zakończenia zawodów jest wymagana');
    }
    if (!body.venue) {
        errors.push('Lokalizacja zawodów jest wymagana');
    }

    if( body.rank !== undefined && !allowedRanks.includes(body.rank)){
        errors.push('Nieprawidłowa ranga zawodów')
    }
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);

    const isStartDateValid = !isNaN(startDate.getTime());
    const isEndDateValid = !isNaN(endDate.getTime());

    if (body.startDate !== undefined && !isStartDateValid) {
        errors.push('Data rozpoczącia zawodów ma nieprawidłowy format');
    }

    if (body.endDate !== undefined && !isEndDateValid) {
        errors.push('Data zakończenia zawodów ma nieprawidłowy format');
    }

    if (isStartDateValid && isEndDateValid && endDate.getTime() < startDate.getTime()) {
        errors.push('Data zakończenia zawodów nie może być przed datą rozpoczecia zawodów');
    }

    return errors;
};

exports.validateUpdateCompetitionDto = (body = {}) => {
    const errors = [];

    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);

    const isStartDateValid = !isNaN(startDate.getTime());
    const isEndDateValid = !isNaN(endDate.getTime());

    if (body.startDate !== undefined && !isStartDateValid) {
        errors.push('Data rozpoczącia zawodów ma nieprawidłowy format');
    }

    if (body.endDate !== undefined && !isEndDateValid) {
        errors.push('Data zakończenia zawodów ma nieprawidłowy format');
    }

    if (
        body.startDate !== undefined &&
        body.endDate !== undefined &&
        isStartDateValid &&
        isEndDateValid &&
        endDate.getTime() < startDate.getTime()
    ) {
        errors.push(
            'Data zakończenia zawodów nie może być przed datą rozpoczęcia zawodów'
        );
    }

    if( body.rank !== undefined && !allowedRanks.includes(body.rank)){
        errors.push('Nieprawidłowa ranga zawodów');
    }

    return errors;
};

exports.mapCreateCompetitionDto = (body) => {
    return {
        name: body.name,
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
        venue: body.venue,
        rank: body.rank,
        description: body.description
    };
};

exports.mapUpdateCompetitionDto = (body) => {
    return {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.startDate !== undefined && { startDate: new Date(body.startDate) }),
        ...(body.endDate !== undefined && { endDate: new Date(body.endDate) }),
        ...(body.venue!== undefined && { venue: body.venue }),
        ...(body.rank !== undefined && { rank: body.rank }),
        ...(body.description !== undefined && { description: body.description }),
    };
};