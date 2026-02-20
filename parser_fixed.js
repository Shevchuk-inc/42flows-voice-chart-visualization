// Покращений базовий парсинг (розпізнає роки та групує дані)
function analyzeDataBasic(text) {
    const yearData = {};
    const monthData = {};
    
    const normalizedText = text.replace(/\s+/g, ' ').trim();
    const lowerText = normalizedText.toLowerCase();
    
    const monthsUkr = {
        'січень': 1, 'січня': 1, 'січні': 1,
        'лютий': 2, 'лютого': 2, 'лютому': 2,
        'березень': 3, 'березня': 3, 'березні': 3,
        'квітень': 4, 'квітня': 4, 'квітні': 4,
        'травень': 5, 'травня': 5, 'травні': 5,
        'червень': 6, 'червня': 6, 'червні': 6,
        'липень': 7, 'липня': 7, 'липні': 7,
        'серпень': 8, 'серпня': 8, 'серпні': 8,
        'вересень': 9, 'вересня': 9, 'вересні': 9,
        'жовтень': 10, 'жовтня': 10, 'жовтні': 10,
        'листопад': 11, 'листопада': 11, 'листопаді': 11,
        'грудень': 12, 'грудня': 12, 'грудні': 12
    };
    
    function parseNumber(numStr) {
        if (!numStr) return 0;
        
        let cleaned = numStr.replace(/\s+/g, '').replace(',', '.');
        let multiplier = 1;
        
        if (/мільйон[іа]?/i.test(numStr)) {
            multiplier = 1000000;
            cleaned = cleaned.replace(/мільйон[іа]?/i, '');
        } else if (/тис(?:яч[іа]?)?|тис\./i.test(numStr)) {
            multiplier = 1000;
            cleaned = cleaned.replace(/тис(?:яч[іа]?)?|тис\./i, '');
        } else if (/млн/i.test(numStr)) {
            multiplier = 1000000;
            cleaned = cleaned.replace(/млн/i, '');
        } else if (/млрд/i.test(numStr)) {
            multiplier = 1000000000;
            cleaned = cleaned.replace(/млрд/i, '');
        }
        
        const num = parseFloat(cleaned) || 0;
        return num * multiplier;
    }
    
    // Перевірка років - покращені патерни
    const yearPattern = /(у|в|за)\s*(20\d{2}|\d{4})\s*(?:році|рік|року|р\.?)?\s*(?:було|продано|прогнозується|прогноз|зафіксовано|становив|становить)?\s*(\d+(?:[,.]\d+)?(?:\s*(?:тис(?:яч[іа]?)?|тис\.|млн|млрд|мільйон[іа]?))?(?:\s*(?:одиниць|грн|uah))?)|(\d+(?:[,.]\d+)?(?:\s*(?:тис(?:яч[іа]?)?|тис\.|млн|млрд|мільйон[іа]?))?)\s*(?:за|у|в|на)\s*(20\d{2}|\d{4})\s*(?:рік|року|році)?|(20\d{2}|\d{4})\s*(?:рік|року|році|р\.?)?[:\s-]+(\d+(?:[,.]\d+)?(?:\s*(?:тис(?:яч[іа]?)?|тис\.|млн|млрд|мільйон[іа]?))?)/gi;
    
    let match;
    while ((match = yearPattern.exec(normalizedText)) !== null) {
        let year, value;
        
        if (match[2] && match[3]) {
            year = match[2];
            value = parseNumber(match[3]);
        } else if (match[4] && match[5]) {
            year = match[5];
            value = parseNumber(match[4]);
        } else if (match[6] && match[7]) {
            year = match[6];
            value = parseNumber(match[7]);
        }
        
        if (year && year.length === 4 && !isNaN(value) && value > 0) {
            if (!yearData[year]) {
                yearData[year] = 0;
            }
            yearData[year] += value;
        }
    }
    
    if (Object.keys(yearData).length > 0) {
        const sorted = Object.entries(yearData).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
        return {
            type: 'line',
            categories: sorted.map(([year]) => year),
            values: sorted.map(([, val]) => Math.round(val * 100) / 100),
            title: 'Дані за роками',
            metadata: { isTimeSeries: true, timeType: 'year' }
        };
    }
    
    // Перевірка місяців - покращені патерни
    const monthPattern = /(у|в)\s*(січні|січня|лютому|лютого|березні|березня|квітні|квітня|травні|травня|червні|червня|липні|липня|серпні|серпня|вересні|вересня|жовтні|жовтня|листопаді|листопада|грудні|грудня)\s*(?:продажі)?\s*(?:склали|було|зафіксовано)?\s*(\d+(?:[,.]\d+)?(?:\s*(?:тис(?:яч[іа]?)?|тис\.|млн|млрд))?(?:\s*грн)?)/gi;
    
    while ((match = monthPattern.exec(normalizedText)) !== null) {
        const monthStr = match[2];
        const value = parseNumber(match[3]);
        
        if (monthStr) {
            const monthLower = monthStr.toLowerCase();
            const monthNum = monthsUkr[monthLower];
            
            if (monthNum && !isNaN(value) && value > 0) {
                const monthName = Object.keys(monthsUkr).find(k => monthsUkr[k] === monthNum && k.length > 5) || monthStr;
                if (!monthData[monthName]) {
                    monthData[monthName] = { num: monthNum, value: 0 };
                }
                monthData[monthName].value += value;
            }
        }
    }
    
    if (Object.keys(monthData).length > 0) {
        const sorted = Object.entries(monthData).sort((a, b) => a[1].num - b[1].num);
        return {
            type: 'line',
            categories: sorted.map(([name]) => name.charAt(0).toUpperCase() + name.slice(1)),
            values: sorted.map(([, data]) => Math.round(data.value * 100) / 100),
            title: 'Дані за місяцями',
            metadata: { isTimeSeries: true, timeType: 'month' }
        };
    }
    
    // Категорії
    const categoryPattern = /([а-яА-ЯіІїЇєЄґҐa-zA-Z][а-яА-ЯіІїЇєЄґҐa-zA-Z\s]{1,30})\s*[:\-–—]\s*(\d+(?:[,.]\d+)?(?:\s*(?:тис(?:яч[іа]?)?|тис\.|млн|млрд|%))?)(?:\s*грн)?/g;
    
    const foundCategories = new Map();
    
    while ((match = categoryPattern.exec(normalizedText)) !== null) {
        let cat = match[1].trim().replace(/\s+/g, ' ');
        const val = parseNumber(match[2]);
        
        if (/(19|20)\d{2}/.test(cat) || monthsUkr[cat.toLowerCase()]) {
            continue;
        }
        
        cat = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
        
        if (cat.length > 1 && !isNaN(val) && val > 0) {
            if (!foundCategories.has(cat)) {
                foundCategories.set(cat, 0);
            }
            foundCategories.set(cat, foundCategories.get(cat) + val);
        }
    }
    
    if (foundCategories.size > 0) {
        const sortedCategories = Array.from(foundCategories.entries()).sort((a, b) => b[1] - a[1]);
        const cats = sortedCategories.map(([cat]) => cat);
        const vals = sortedCategories.map(([, val]) => Math.round(val * 100) / 100);
        
        const usePie = cats.length >= 2 && cats.length <= 3;
        return {
            type: usePie ? 'pie' : 'bar',
            categories: cats,
            values: vals,
            title: 'Дані за категоріями',
            metadata: { isCategory: true }
        };
    }
    
    // Прості числа
    const simpleNumbers = normalizedText.match(/\d+(?:[,.]\d+)?/g) || [];
    if (simpleNumbers.length > 0) {
        const numValues = simpleNumbers.map(n => parseNumber(n)).filter(v => v > 0);
        
        if (numValues.length > 0) {
            const cats = numValues.map((_, i) => `Елемент ${i + 1}`);
            return {
                type: numValues.length > 5 ? 'line' : 'bar',
                categories: cats,
                values: numValues.map(v => Math.round(v * 100) / 100),
                title: 'Числові дані',
                metadata: { isNumeric: true }
            };
        }
    }
    
    return {
        type: 'bar',
        categories: ['Немає даних'],
        values: [0],
        title: 'Дані не знайдено',
        metadata: {}
    };
}
