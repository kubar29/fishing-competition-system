const CATEGORY_RULES = {
    OPEN: {},
    SENIOR: {},
    WOMAN: {},
    U25: { maxAge: 24 },
    U20: { maxAge: 19 },
    U15: { maxAge: 14 },
    MASTER55: { minAge: 55 },
    MASTER65: { minAge: 65 }
};

module.exports = CATEGORY_RULES;