/**
 * Опис можливих типів візуалізацій через ECharts
 * Використовується для автоматичного вибору найкращого типу діаграми
 */

export const EChartsVisualizationTypes = {
    // Стовпчаста діаграма (Bar Chart)
    bar: {
        name: 'Стовпчаста діаграма',
        description: 'Ідеальна для порівняння категорій, дискретних значень',
        useCases: [
            'Порівняння категорій (продажі, відділи, продукти)',
            'Дискретні дані без часової послідовності',
            'Менше 10 категорій',
            'Дані з двокрапкою (Категорія: значення)'
        ],
        echartsType: 'bar',
        minDataPoints: 1,
        maxDataPoints: 20,
        bestFor: ['категорії', 'порівняння', 'дискретні дані'],
        config: {
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' }
            },
            xAxis: { type: 'category' },
            yAxis: { type: 'value' },
            series: [{
                type: 'bar',
                itemStyle: {
                    color: '#667eea' // Використовуємо простий колір, градієнт додамо в HTML
                },
                label: { show: true, position: 'top' }
            }]
        }
    },

    // Лінійний графік (Line Chart)
    line: {
        name: 'Лінійний графік',
        description: 'Ідеальний для часових рядів, трендів, послідовних даних',
        useCases: [
            'Часові ряди (роки, місяці, дні)',
            'Тренди та зміни в часі',
            'Більше 5 точок даних',
            'Послідовні дані з порядком'
        ],
        echartsType: 'line',
        minDataPoints: 2,
        maxDataPoints: 1000,
        bestFor: ['часові ряди', 'роки', 'місяці', 'тренди', 'послідовність'],
        config: {
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category' },
            yAxis: { type: 'value' },
            series: [{
                type: 'line',
                smooth: true,
                lineStyle: { color: '#667eea', width: 3 },
                itemStyle: { color: '#764ba2' },
                areaStyle: {
                    color: 'rgba(102, 126, 234, 0.3)' // Спрощений варіант
                },
                label: { show: true, position: 'top' }
            }]
        }
    },

    // Кругова діаграма (Pie Chart)
    pie: {
        name: 'Кругова діаграма',
        description: 'Ідеальна для показу частин від цілого, пропорцій',
        useCases: [
            'Частки від загальної суми',
            '2-5 категорій',
            'Пропорційне представлення',
            'Відсоткові співвідношення'
        ],
        echartsType: 'pie',
        minDataPoints: 2,
        maxDataPoints: 8,
        bestFor: ['частки', 'пропорції', 'відсотки', 'частини цілого'],
        config: {
            tooltip: {
                trigger: 'item',
                formatter: '{a} <br/>{b}: {c} ({d}%)'
            },
            legend: {
                orient: 'vertical',
                left: 'left',
                top: 'middle'
            },
            series: [{
                name: 'Значення',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: {
                    show: true,
                    formatter: '{b}: {c}\n({d}%)'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 16,
                        fontWeight: 'bold'
                    }
                }
            }]
        }
    },

    // Скатер-діаграма (Scatter Plot)
    scatter: {
        name: 'Точкова діаграма',
        description: 'Для кореляцій, розподілу даних, залежностей',
        useCases: [
            'Кореляція між змінними',
            'Розподіл даних',
            'Залежності між величинами',
            'Великі набори даних'
        ],
        echartsType: 'scatter',
        minDataPoints: 3,
        maxDataPoints: 10000,
        bestFor: ['кореляція', 'розподіл', 'залежності'],
        config: {
            tooltip: { trigger: 'item' },
            xAxis: { type: 'value', scale: true },
            yAxis: { type: 'value', scale: true },
            series: [{
                type: 'scatter',
                symbolSize: 10,
                itemStyle: { color: '#667eea' }
            }]
        }
    },

    // Обласна діаграма (Area Chart)
    area: {
        name: 'Обласна діаграма',
        description: 'Лінійний графік з заповненою областю, підкреслює обсяг',
        useCases: [
            'Часові ряди з акцентом на обсяг',
            'Накопичені значення',
            'Тренди з візуалізацією масштабу'
        ],
        echartsType: 'line',
        minDataPoints: 2,
        maxDataPoints: 1000,
        bestFor: ['часові ряди', 'обсяги', 'накопичення'],
        config: {
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category' },
            yAxis: { type: 'value' },
            series: [{
                type: 'line',
                areaStyle: {
                    color: 'rgba(102, 126, 234, 0.5)' // Спрощений варіант
                },
                lineStyle: { color: '#667eea', width: 2 }
            }]
        }
    }
};

/**
 * Аналізує дані та визначає найкращий тип візуалізації
 * @param {Object} data - Дані для аналізу {categories, values, metadata}
 * @returns {Object} - Рекомендація з типом та обґрунтуванням
 */
export function recommendVisualization(data) {
    const { categories, values, metadata = {} } = data;
    const dataPoints = values.length;
    const recommendations = [];
    
    // Крок 1: Аналіз кількості точок даних
    recommendations.push({
        step: 1,
        title: 'Аналіз кількості даних',
        description: `Знайдено ${dataPoints} точок даних`,
        decision: dataPoints > 0 ? 'Дані знайдено' : 'Дані не знайдено'
    });
    
    // Крок 2: Перевірка на часові ряди
    const isTimeSeries = checkTimeSeries(categories, metadata);
    recommendations.push({
        step: 2,
        title: 'Перевірка на часові ряди',
        description: isTimeSeries.found 
            ? `Виявлено часові дані: ${isTimeSeries.type}`
            : 'Часові дані не виявлено',
        decision: isTimeSeries.found ? 'Використати лінійний графік' : 'Продовжити аналіз'
    });
    
    // Крок 3: Аналіз структури категорій
    const categoryAnalysis = analyzeCategories(categories);
    recommendations.push({
        step: 3,
        title: 'Аналіз структури категорій',
        description: categoryAnalysis.description,
        decision: categoryAnalysis.recommendation
    });
    
    // Крок 4: Визначення типу візуалізації
    let recommendedType = 'bar';
    let reasoning = [];
    
    if (isTimeSeries.found) {
        recommendedType = 'line';
        reasoning.push('Часові дані найкраще відображаються лінійним графіком');
    } else if (dataPoints >= 2 && dataPoints <= 5 && !isTimeSeries.found) {
        recommendedType = 'pie';
        reasoning.push('Невелика кількість категорій ідеальна для кругової діаграми');
        reasoning.push('Показує пропорції між категоріями');
    } else if (dataPoints > 5) {
        recommendedType = 'line';
        reasoning.push('Багато точок даних - лінійний графік краще показує тренди');
    } else {
        recommendedType = 'bar';
        reasoning.push('Стовпчаста діаграма - універсальний вибір для порівняння');
    }
    
    recommendations.push({
        step: 4,
        title: 'Вибір типу візуалізації',
        description: `Рекомендовано: ${EChartsVisualizationTypes[recommendedType].name}`,
        decision: reasoning.join('; '),
        selected: recommendedType
    });
    
    // Крок 5: Фінальна рекомендація
    const finalRecommendation = EChartsVisualizationTypes[recommendedType];
    recommendations.push({
        step: 5,
        title: 'Фінальне рішення',
        description: finalRecommendation.description,
        decision: `Використано: ${finalRecommendation.name}`,
        config: finalRecommendation.config
    });
    
    return {
        type: recommendedType,
        visualization: finalRecommendation,
        recommendations: recommendations,
        reasoning: reasoning.join('. ')
    };
}

/**
 * Перевіряє, чи є дані часовим рядом
 */
function checkTimeSeries(categories, metadata) {
    // Перевірка на роки
    const yearPattern = /(19|20)\d{2}/;
    const hasYears = categories.some(cat => yearPattern.test(cat));
    
    if (hasYears) {
        return {
            found: true,
            type: 'Роки',
            pattern: 'year'
        };
    }
    
    // Перевірка на місяці
    const monthNames = ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень',
                       'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];
    const hasMonths = categories.some(cat => 
        monthNames.some(month => cat.toLowerCase().includes(month))
    );
    
    if (hasMonths) {
        return {
            found: true,
            type: 'Місяці',
            pattern: 'month'
        };
    }
    
    // Перевірка на послідовність
    if (metadata.isSequential) {
        return {
            found: true,
            type: 'Послідовні дані',
            pattern: 'sequential'
        };
    }
    
    return { found: false };
}

/**
 * Аналізує структуру категорій
 */
function analyzeCategories(categories) {
    if (categories.length === 0) {
        return {
            description: 'Категорії не знайдено',
            recommendation: 'Використати числові індекси'
        };
    }
    
    const avgLength = categories.reduce((sum, cat) => sum + cat.length, 0) / categories.length;
    const hasLongNames = avgLength > 15;
    
    return {
        description: `${categories.length} категорій, середня довжина назви: ${avgLength.toFixed(1)} символів`,
        recommendation: hasLongNames 
            ? 'Рекомендовано обертати підписи на осі X'
            : 'Підписи поміщаються без обертання'
    };
}

