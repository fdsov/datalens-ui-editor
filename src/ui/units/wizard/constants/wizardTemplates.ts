import cloneDeep from 'lodash/cloneDeep';
import type {CommonSharedExtraSettings, Field, Shared, Sort} from 'shared';
import {
    DATASET_FIELD_TYPES,
    DatasetFieldType,
    PlaceholderId,
    SortDirection,
    WizardVisualizationId,
    isParameter,
} from 'shared';

import {
    BAR_VISUALIZATION,
    COLUMN_VISUALIZATION,
    DONUT_VISUALIZATION,
    FLAT_TABLE_VISUALIZATION,
    LINE_VISUALIZATION,
    METRIC_VISUALIZATION,
    PIVOT_TABLE_VISUALIZATION,
} from '../../../constants/visualizations';
import {isFieldVisible} from '../utils/wizard';

export type WizardTemplatePreviewKind =
    | 'line'
    | 'bar'
    | 'donut'
    | 'metric'
    | 'pivot'
    | 'table'
    | 'column';

export type WizardChartTemplateId =
    | 'time-trend'
    | 'top-ranking'
    | 'share-donut'
    | 'kpi-metric'
    | 'pivot-summary'
    | 'flat-table'
    | 'stacked-column';

export type WizardChartTemplate = {
    id: WizardChartTemplateId;
    qa: string;
    title: string;
    badge: string;
    badgeTheme: 'info' | 'success' | 'warning' | 'normal';
    description: string;
    visualizationId: WizardVisualizationId;
    previewKind: WizardTemplatePreviewKind;
    needsMeasure: boolean;
};

export type SmartDatasetFields = {
    dateField: Field | null;
    categoryFields: Field[];
    measureCandidate: Field | null;
    flatTableFields: Field[];
};

export type ResolvedWizardTemplatePlan = {
    baseVisualization: Shared['visualization'];
    populatedVisualization: Shared['visualization'];
    colors: Field[];
    sort: Sort[];
    labels: Field[];
    extraSettingsPatch: Partial<CommonSharedExtraSettings>;
    summaryParts: string[];
};

const DATE_DATA_TYPES = new Set<string>([
    DATASET_FIELD_TYPES.DATE,
    'datetime',
    DATASET_FIELD_TYPES.GENERICDATETIME,
    DATASET_FIELD_TYPES.DATETIMETZ,
]);

const NUMBER_DATA_TYPES = new Set<string>([
    DATASET_FIELD_TYPES.INTEGER,
    DATASET_FIELD_TYPES.UINTEGER,
    DATASET_FIELD_TYPES.FLOAT,
]);

const PREFERRED_DATE_RE = /(date|day|month|week|cohort|period|dt|time)/i;
const DEPRIORITIZED_DATE_RE = /(calculated_at|updated_at|loaded_at|inserted_at|synced_at)/i;
const PREFERRED_METRIC_RE =
    /(revenue|amount|sum|total|depvol|deposit|ggr|ngr|profit|sales|ftd|payers|users|players|orders|count|cnt|cost|spend|ltv|roi)/i;
const DEPRIORITIZED_NUMBER_RE = /(^id$|_id$|^year$|^month$|^day$|^life_month$|^k_)/i;
const DEPRIORITIZED_CATEGORY_RE = /(^id$|_id$|uuid|guid|hash|url)/i;

export const WIZARD_CHART_TEMPLATES: WizardChartTemplate[] = [
    {
        id: 'time-trend',
        qa: 'wizard-template-time-trend',
        title: 'Тренд во времени',
        badge: 'Линия',
        badgeTheme: 'info',
        description:
            'Линейный график: дата на оси X, главная числовая метрика (SUM) на Y и разбивка по категории в цветах.',
        visualizationId: WizardVisualizationId.Line,
        previewKind: 'line',
        needsMeasure: true,
    },
    {
        id: 'top-ranking',
        qa: 'wizard-template-top-ranking',
        title: 'Топ-рейтинг',
        badge: 'Bar',
        badgeTheme: 'success',
        description:
            'Горизонтальный рейтинг категорий: автосортировка по убыванию метрики и подписи значений на столбцах.',
        visualizationId: WizardVisualizationId.Bar,
        previewKind: 'bar',
        needsMeasure: true,
    },
    {
        id: 'share-donut',
        qa: 'wizard-template-share-donut',
        title: 'Доли и структура',
        badge: 'Donut',
        badgeTheme: 'info',
        description:
            'Кольцевая диаграмма распределения по категориям с сортировкой от большего к меньшему и подписями.',
        visualizationId: WizardVisualizationId.Donut,
        previewKind: 'donut',
        needsMeasure: true,
    },
    {
        id: 'kpi-metric',
        qa: 'wizard-template-kpi-metric',
        title: 'KPI-индикатор',
        badge: 'KPI',
        badgeTheme: 'warning',
        description:
            'Крупная карточка одного ключевого показателя — удобно вставлять в верхний ряд дашборда.',
        visualizationId: WizardVisualizationId.Metric,
        previewKind: 'metric',
        needsMeasure: true,
    },
    {
        id: 'pivot-summary',
        qa: 'wizard-template-pivot-summary',
        title: 'Сводная таблица (Pivot)',
        badge: 'Pivot',
        badgeTheme: 'success',
        description:
            'Матрица «категория × дата/сегмент» с агрегированной метрикой и автоматически включённой строкой Итого.',
        visualizationId: WizardVisualizationId.PivotTable,
        previewKind: 'pivot',
        needsMeasure: true,
    },
    {
        id: 'flat-table',
        qa: 'wizard-template-flat-table',
        title: 'Детальная таблица',
        badge: 'Таблица',
        badgeTheme: 'normal',
        description:
            'Плоская таблица с первыми 6 ключевыми колонками датасета (даты, категории, числа) и пагинацией.',
        visualizationId: WizardVisualizationId.FlatTable,
        previewKind: 'table',
        needsMeasure: false,
    },
    {
        id: 'stacked-column',
        qa: 'wizard-template-stacked-column',
        title: 'Динамика с разбивкой',
        badge: 'Столбцы',
        badgeTheme: 'info',
        description:
            'Столбчатая диаграмма с накоплением: дата на X, метрика на Y и разбивка по каналам/странам в цветах.',
        visualizationId: WizardVisualizationId.Column,
        previewKind: 'column',
        needsMeasure: true,
    },
];

function scoreFieldName(field: Field, preferRe: RegExp, deprioritizeRe: RegExp): number {
    const key = `${field.title || ''} ${field.source || ''}`;
    let score = 0;
    if (preferRe.test(key)) {
        score += 10;
    }
    if (deprioritizeRe.test(key)) {
        score -= 10;
    }
    return score;
}

export function pickSmartDatasetFields(dimensions: Field[], measures: Field[]): SmartDatasetFields {
    const visibleDimensions = dimensions.filter(
        (f) => isFieldVisible(f) && !f.quickFormula && !isParameter(f),
    );
    const visibleMeasures = measures.filter(
        (f) => isFieldVisible(f) && !f.quickFormula && !isParameter(f),
    );

    const dateCandidates = visibleDimensions
        .filter((f) => DATE_DATA_TYPES.has(f.data_type))
        .sort(
            (a, b) =>
                scoreFieldName(b, PREFERRED_DATE_RE, DEPRIORITIZED_DATE_RE) -
                scoreFieldName(a, PREFERRED_DATE_RE, DEPRIORITIZED_DATE_RE),
        );

    const dateField = dateCandidates[0] || null;

    const stringDimensions = visibleDimensions
        .filter((f) => f.data_type === DATASET_FIELD_TYPES.STRING)
        .sort(
            (a, b) =>
                scoreFieldName(
                    b,
                    /(channel|country|source|brand|product|category|region|geo|status)/i,
                    DEPRIORITIZED_CATEGORY_RE,
                ) -
                scoreFieldName(
                    a,
                    /(channel|country|source|brand|product|category|region|geo|status)/i,
                    DEPRIORITIZED_CATEGORY_RE,
                ),
        );

    const nonDateDimensions = visibleDimensions.filter((f) => !DATE_DATA_TYPES.has(f.data_type));
    const categoryFields =
        stringDimensions.length > 0
            ? stringDimensions
            : nonDateDimensions.length > 0
              ? nonDateDimensions
              : visibleDimensions;

    const numericDimensions = visibleDimensions
        .filter((f) => NUMBER_DATA_TYPES.has(f.data_type))
        .sort(
            (a, b) =>
                scoreFieldName(b, PREFERRED_METRIC_RE, DEPRIORITIZED_NUMBER_RE) -
                scoreFieldName(a, PREFERRED_METRIC_RE, DEPRIORITIZED_NUMBER_RE),
        );

    const sortedMeasures = [...visibleMeasures].sort(
        (a, b) =>
            scoreFieldName(b, PREFERRED_METRIC_RE, DEPRIORITIZED_NUMBER_RE) -
            scoreFieldName(a, PREFERRED_METRIC_RE, DEPRIORITIZED_NUMBER_RE),
    );

    const measureCandidate =
        sortedMeasures[0] || numericDimensions[0] || visibleDimensions[0] || null;

    const flatPool: Field[] = [];
    const seen = new Set<string>();
    const addUnique = (field: Field | null | undefined) => {
        if (!field || seen.has(field.guid) || flatPool.length >= 6) {
            return;
        }
        seen.add(field.guid);
        flatPool.push(field);
    };

    addUnique(dateField);
    categoryFields.slice(0, 2).forEach(addUnique);
    sortedMeasures.slice(0, 3).forEach(addUnique);
    numericDimensions.slice(0, 3).forEach(addUnique);
    visibleDimensions.forEach(addUnique);
    visibleMeasures.forEach(addUnique);

    return {
        dateField,
        categoryFields,
        measureCandidate,
        flatTableFields: flatPool,
    };
}

function getBaseVisualizationById(id: WizardVisualizationId): Shared['visualization'] {
    switch (id) {
        case WizardVisualizationId.Line:
            return cloneDeep(LINE_VISUALIZATION);
        case WizardVisualizationId.Bar:
            return cloneDeep(BAR_VISUALIZATION);
        case WizardVisualizationId.Donut:
            return cloneDeep(DONUT_VISUALIZATION);
        case WizardVisualizationId.Metric:
            return cloneDeep(METRIC_VISUALIZATION);
        case WizardVisualizationId.PivotTable:
            return cloneDeep(PIVOT_TABLE_VISUALIZATION);
        case WizardVisualizationId.FlatTable:
            return cloneDeep(FLAT_TABLE_VISUALIZATION);
        case WizardVisualizationId.Column:
        default:
            return cloneDeep(COLUMN_VISUALIZATION);
    }
}

function setPlaceholderItems(
    visualization: Shared['visualization'],
    placeholderId: string,
    items: Field[],
) {
    const placeholder = visualization.placeholders.find((p) => p.id === placeholderId);
    if (placeholder) {
        placeholder.items = items.map((item) => cloneDeep(item));
    }
}

function makeSortDesc(field: Field): Sort {
    return {
        ...cloneDeep(field),
        direction: SortDirection.DESC,
    } as Sort;
}

export function resolveWizardTemplatePlan({
    template,
    picked,
    resolvedMeasure,
}: {
    template: WizardChartTemplate;
    picked: SmartDatasetFields;
    resolvedMeasure: Field | null;
}): ResolvedWizardTemplatePlan {
    const baseVisualization = getBaseVisualizationById(template.visualizationId);
    const populatedVisualization = cloneDeep(baseVisualization);

    let colors: Field[] = [];
    let sort: Sort[] = [];
    let labels: Field[] = [];
    const extraSettingsPatch: Partial<CommonSharedExtraSettings> = {};
    const summaryParts: string[] = [];

    const primaryCategory = picked.categoryFields[0] || null;
    const secondaryCategory = picked.categoryFields[1] || null;
    const measure = resolvedMeasure;

    switch (template.id) {
        case 'time-trend':
        case 'stacked-column': {
            const xField = picked.dateField || primaryCategory;
            if (xField) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.X, [xField]);
                summaryParts.push(`X: ${xField.title}`);
            }
            if (measure) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Y, [measure]);
                summaryParts.push(`Y: ${measure.fakeTitle || measure.title}`);
            }
            if (primaryCategory && (!xField || primaryCategory.guid !== xField.guid)) {
                colors = [cloneDeep(primaryCategory)];
                summaryParts.push(`Цвета: ${primaryCategory.title}`);
            }
            break;
        }
        case 'top-ranking': {
            const yField = primaryCategory || picked.dateField;
            if (yField) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Y, [yField]);
                summaryParts.push(`Y: ${yField.title}`);
            }
            if (measure) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.X, [measure]);
                sort = [makeSortDesc(measure)];
                labels = [cloneDeep(measure)];
                summaryParts.push(`X: ${measure.fakeTitle || measure.title}`);
            }
            break;
        }
        case 'share-donut': {
            const colorDim = primaryCategory || picked.dateField;
            if (colorDim) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Colors, [colorDim]);
                summaryParts.push(`Категории: ${colorDim.title}`);
            }
            if (measure) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Measures, [measure]);
                sort = [makeSortDesc(measure)];
                labels = [cloneDeep(measure)];
                summaryParts.push(`Метрика: ${measure.fakeTitle || measure.title}`);
            }
            break;
        }
        case 'kpi-metric': {
            if (measure) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Measures, [measure]);
                summaryParts.push(`Показатель: ${measure.fakeTitle || measure.title}`);
            }
            break;
        }
        case 'pivot-summary': {
            const rowField = primaryCategory || picked.dateField;
            const colField =
                picked.dateField && (!rowField || picked.dateField.guid !== rowField.guid)
                    ? picked.dateField
                    : secondaryCategory && (!rowField || secondaryCategory.guid !== rowField.guid)
                      ? secondaryCategory
                      : null;

            if (rowField) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.PivotTableRows, [
                    rowField,
                ]);
                summaryParts.push(`Строки: ${rowField.title}`);
            }
            if (colField) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.PivotTableColumns, [
                    colField,
                ]);
                summaryParts.push(`Столбцы: ${colField.title}`);
            }
            if (measure) {
                setPlaceholderItems(populatedVisualization, PlaceholderId.Measures, [measure]);
                summaryParts.push(`Метрика: ${measure.fakeTitle || measure.title}`);
            }
            extraSettingsPatch.totals = 'on';
            break;
        }
        case 'flat-table': {
            if (picked.flatTableFields.length > 0) {
                setPlaceholderItems(
                    populatedVisualization,
                    PlaceholderId.FlatTableColumns,
                    picked.flatTableFields,
                );
                summaryParts.push(`Колонок: ${picked.flatTableFields.length}`);
            }
            extraSettingsPatch.pagination = 'on';
            extraSettingsPatch.limit = 100;
            break;
        }
    }

    return {
        baseVisualization,
        populatedVisualization,
        colors,
        sort,
        labels,
        extraSettingsPatch,
        summaryParts,
    };
}

export function isMeasureReadyField(field: Field): boolean {
    return field.type === DatasetFieldType.Measure;
}
