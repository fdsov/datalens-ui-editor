import {batch} from 'react-redux';
import type {Field} from 'shared';
import {PlaceholderId} from 'shared';
import type {DatalensGlobalState} from 'ui';

import type {WizardChartTemplate} from '../constants/wizardTemplates';
import {
    isMeasureReadyField,
    pickSmartDatasetFields,
    resolveWizardTemplatePlan,
} from '../constants/wizardTemplates';
import type {WizardDispatch} from '../reducers';
import {selectDimensions, selectMeasures} from '../selectors/dataset';
import {selectExtraSettings} from '../selectors/widget';
import {prepareFieldToMeasureTransformation} from '../utils/visualization';

import {updatePlaceholderSettingsAction} from './placeholder';
import {updatePreviewAndClientChartsConfig} from './preview';
import {setColors, setLabels, setSegments, setShapes, setSort, setTooltips} from './visualization';
import {setExtraSettings} from './widget';

import {setVisualization, transformVisualizationItem} from './index';

export type ApplyWizardTemplateResult = {
    applied: boolean;
    summary: string;
};

export function applyWizardTemplate(template: WizardChartTemplate) {
    return async (
        dispatch: WizardDispatch,
        getState: () => DatalensGlobalState,
    ): Promise<ApplyWizardTemplateResult> => {
        const state = getState();
        const dimensions = selectDimensions(state);
        const measures = selectMeasures(state);

        if (dimensions.length === 0 && measures.length === 0) {
            return {
                applied: false,
                summary: 'Сначала выберите датасет слева',
            };
        }

        const picked = pickSmartDatasetFields(dimensions, measures);
        let resolvedMeasure: Field | null = null;

        if (template.needsMeasure && picked.measureCandidate) {
            if (isMeasureReadyField(picked.measureCandidate)) {
                resolvedMeasure = picked.measureCandidate;
            } else {
                const transformed = await dispatch(
                    transformVisualizationItem({
                        transformField: prepareFieldToMeasureTransformation,
                        item: picked.measureCandidate,
                        needUpdate: false,
                    }),
                );
                resolvedMeasure = transformed || picked.measureCandidate;
            }
        }

        const plan = resolveWizardTemplatePlan({
            template,
            picked,
            resolvedMeasure,
        });

        const currentExtraSettings = selectExtraSettings(getState()) || {};

        batch(() => {
            // Switch visualization ID first (handles any transition rules cleanly),
            // then overwrite with the exact populated placeholders.
            dispatch(setVisualization({visualization: plan.baseVisualization}));
            dispatch(setColors({colors: []}));
            dispatch(setSort({sort: []}));
            dispatch(setLabels({labels: []}));
            dispatch(setShapes({shapes: []}));
            dispatch(setTooltips({tooltips: []}));
            dispatch(setSegments({segments: []}));

            dispatch(setVisualization({visualization: plan.populatedVisualization}));

            const xPlaceholder = plan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.X,
            );
            if (xPlaceholder && xPlaceholder.items.length > 0) {
                dispatch(
                    updatePlaceholderSettingsAction(xPlaceholder.items, undefined, {
                        placeholder: xPlaceholder,
                        visualization: plan.populatedVisualization,
                    }),
                );
            }

            const yPlaceholder = plan.populatedVisualization.placeholders.find(
                (p) => p.id === PlaceholderId.Y,
            );
            if (yPlaceholder && yPlaceholder.items.length > 0) {
                dispatch(
                    updatePlaceholderSettingsAction(yPlaceholder.items, undefined, {
                        placeholder: yPlaceholder,
                        visualization: plan.populatedVisualization,
                    }),
                );
            }

            if (plan.colors.length > 0) {
                dispatch(setColors({colors: plan.colors}));
            }
            if (plan.sort.length > 0) {
                dispatch(setSort({sort: plan.sort}));
            }
            if (plan.labels.length > 0) {
                dispatch(setLabels({labels: plan.labels}));
            }
            if (Object.keys(plan.extraSettingsPatch).length > 0) {
                dispatch(
                    setExtraSettings({
                        ...currentExtraSettings,
                        ...plan.extraSettingsPatch,
                    }),
                );
            }

            dispatch(updatePreviewAndClientChartsConfig({}));
        });

        return {
            applied: true,
            summary: plan.summaryParts.join(' · '),
        };
    };
}
