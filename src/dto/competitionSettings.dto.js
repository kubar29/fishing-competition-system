const allowedAssignmentModes = ['DRAW', 'MANUAL'];

exports.validateCompetitionSettingsDto = (body = {}) => {
    const errors = [];

    const roundCount = body.roundCount;

    if( !Number.isInteger(roundCount) || roundCount <= 0){
        errors.push('Liczba tur musi być dodatnią liczbą całkowitą');
    }

    if(!allowedAssignmentModes.includes(body.assignmentMode)){
        errors.push('Dozwolone tryby przypisania stanowisk to MANUAL i DRAW');
    }

    return errors;
};

exports.mapCompetitionSettingsDto = (body) => {
    return{
        roundCount: body.roundCount,
        assignmentMode: body.assignmentMode
    };
};