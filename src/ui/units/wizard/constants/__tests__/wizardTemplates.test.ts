import type {Field} from 'shared';
import {
    DATASET_FIELD_TYPES,
    DatasetFieldType,
    PlaceholderId,
    SortDirection,
    WizardVisualizationId,
} from 'shared';

import {
    WIZARD_CHART_TEMPLATES,
    pickSmartDatasetFields,
    resolveWizardTemplatePlan,
} from '../wizardTemplates';

function makeField(partial: Partial<Field> & {guid: string; title: string}): Field {
    return {
        datasetId: 'ds-retention',
        type: DatasetFieldType.Dimension,
        data_type: DATASET_FIELD_TYPES.STRING,
        hidden: false,
        quickFormula: false,
        source: partial.title,
        ...partial,
    } as Field;
}

function getTemplate(id: string) {
    const found = WIZARD_CHART_TEMPLATES.find((t) => t.id === id);
    if (!found) {
        throw new Error(`Wizard template not found: ${id}`);
    }
    return found;
}

const RETENTION_DIMENSIONS: Field[] = [
    makeField({
        guid: 'f-calc-at',
        title: 'calculated_at',
        data_type: DATASET_FIELD_TYPES.GENERICDATETIME,
    }),
    makeField({
        guid: 'f-cohort-month',
        title: 'cohort_month',
        data_type: DATASET_FIELD_TYPES.DATE,
    }),
    makeField({
        guid: 'f-channel',
        title: 'channel',
        data_type: DATASET_FIELD_TYPES.STRING,
    }),
    makeField({
        guid: 'f-country',
        title: 'country',
        data_type: DATASET_FIELD_TYPES.STRING,
    }),
    makeField({
        guid: 'f-life-month',
        title: 'life_month',
        data_type: DATASET_FIELD_TYPES.INTEGER,
    }),
    makeField({
        guid: 'f-k-depvol',
        title: 'k_depvol',
        data_type: DATASET_FIELD_TYPES.FLOAT,
    }),
    makeField({
        guid: 'f-base-depvol',
        title: 'base_depvol',
        data_type: DATASET_FIELD_TYPES.FLOAT,
    }),
    makeField({
        guid: 'f-base-payers',
        title: 'base_payers',
        data_type: DATASET_FIELD_TYPES.INTEGER,
    }),
];

describe('wizardTemplates', () => {
    it('smart-picks business date, category, and metric from dimensions-only dataset', () => {
        const picked = pickSmartDatasetFields(RETENTION_DIMENSIONS, []);

        expect(picked.dateField?.guid).toBe('f-cohort-month');
        expect(picked.categoryFields[0]?.guid).toBe('f-channel');
        expect(picked.categoryFields[1]?.guid).toBe('f-country');
        expect(picked.measureCandidate?.guid).toBe('f-base-depvol');
        expect(picked.flatTableFields).toHaveLength(6);
    });

    it('resolves all 7 chart templates with proper placeholders and settings', () => {
        expect(WIZARD_CHART_TEMPLATES).toHaveLength(7);

        const picked = pickSmartDatasetFields(RETENTION_DIMENSIONS, []);
        const resolvedMeasure = makeField({
            guid: 'f-base-depvol-sum',
            title: 'base_depvol',
            type: DatasetFieldType.Measure,
            data_type: DATASET_FIELD_TYPES.FLOAT,
        });

        // 1. Time trend (Line)
        const linePlan = resolveWizardTemplatePlan({
            template: getTemplate('time-trend'),
            picked,
            resolvedMeasure,
        });
        expect(linePlan.populatedVisualization.id).toBe(WizardVisualizationId.Line);
        expect(
            linePlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.X)
                ?.items[0]?.guid,
        ).toBe('f-cohort-month');
        expect(
            linePlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.Y)
                ?.items[0]?.guid,
        ).toBe('f-base-depvol-sum');
        expect(linePlan.colors[0]?.guid).toBe('f-channel');

        // 2. Top ranking (Bar, desc sort + labels)
        const barPlan = resolveWizardTemplatePlan({
            template: getTemplate('top-ranking'),
            picked,
            resolvedMeasure,
        });
        expect(barPlan.populatedVisualization.id).toBe(WizardVisualizationId.Bar);
        expect(
            barPlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.Y)
                ?.items[0]?.guid,
        ).toBe('f-channel');
        expect(
            barPlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.X)
                ?.items[0]?.guid,
        ).toBe('f-base-depvol-sum');
        expect(barPlan.sort[0]?.direction).toBe(SortDirection.DESC);
        expect(barPlan.labels[0]?.guid).toBe('f-base-depvol-sum');

        // 3. Share donut
        const donutPlan = resolveWizardTemplatePlan({
            template: getTemplate('share-donut'),
            picked,
            resolvedMeasure,
        });
        expect(donutPlan.populatedVisualization.id).toBe(WizardVisualizationId.Donut);
        expect(
            donutPlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.Colors)
                ?.items[0]?.guid,
        ).toBe('f-channel');
        expect(
            donutPlan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.Measures,
            )?.items[0]?.guid,
        ).toBe('f-base-depvol-sum');

        // 4. KPI metric
        const kpiPlan = resolveWizardTemplatePlan({
            template: getTemplate('kpi-metric'),
            picked,
            resolvedMeasure,
        });
        expect(kpiPlan.populatedVisualization.id).toBe(WizardVisualizationId.Metric);
        expect(
            kpiPlan.populatedVisualization.placeholders.find((p) => p.id === PlaceholderId.Measures)
                ?.items[0]?.guid,
        ).toBe('f-base-depvol-sum');

        // 5. Pivot summary (totals on)
        const pivotPlan = resolveWizardTemplatePlan({
            template: getTemplate('pivot-summary'),
            picked,
            resolvedMeasure,
        });
        expect(pivotPlan.populatedVisualization.id).toBe(WizardVisualizationId.PivotTable);
        expect(pivotPlan.extraSettingsPatch.totals).toBe('on');
        expect(
            pivotPlan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.PivotTableRows,
            )?.items[0]?.guid,
        ).toBe('f-channel');
        expect(
            pivotPlan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.PivotTableColumns,
            )?.items[0]?.guid,
        ).toBe('f-cohort-month');

        // 6. Flat table (pagination on)
        const tablePlan = resolveWizardTemplatePlan({
            template: getTemplate('flat-table'),
            picked,
            resolvedMeasure: null,
        });
        expect(tablePlan.populatedVisualization.id).toBe(WizardVisualizationId.FlatTable);
        expect(tablePlan.extraSettingsPatch.pagination).toBe('on');
        expect(
            tablePlan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.FlatTableColumns,
            )?.items,
        ).toHaveLength(6);

        // 7. Stacked column
        const colPlan = resolveWizardTemplatePlan({
            template: getTemplate('stacked-column'),
            picked,
            resolvedMeasure,
        });
        expect(colPlan.populatedVisualization.id).toBe(WizardVisualizationId.Column);
        expect(colPlan.colors[0]?.guid).toBe('f-channel');
    });
});
