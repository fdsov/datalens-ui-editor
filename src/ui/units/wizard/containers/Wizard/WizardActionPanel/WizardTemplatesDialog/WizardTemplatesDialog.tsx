import React from 'react';

import {ArrowUpRightFromSquare, LayoutHeaderCellsLarge} from '@gravity-ui/icons';
import {ActionTooltip, Button, Dialog, Icon, Label, Loader, Toaster} from '@gravity-ui/uikit';
import block from 'bem-cn-lite';
import {useDispatch, useSelector} from 'react-redux';

import type {WidgetData} from '../../../../actions/widget';
import {applyWizardTemplate} from '../../../../actions/wizardTemplates';
import type {
    WizardChartTemplate,
    WizardTemplatePreviewKind,
} from '../../../../constants/wizardTemplates';
import {
    WIZARD_CHART_TEMPLATES,
    pickSmartDatasetFields,
} from '../../../../constants/wizardTemplates';
import {
    selectDataset,
    selectDatasetId,
    selectDimensions,
    selectMeasures,
} from '../../../../selectors/dataset';

import './WizardTemplatesDialog.scss';

const b = block('wizard-templates-dialog');
const toaster = new Toaster();

const ChartPreviewSvg: React.FC<{kind: WizardTemplatePreviewKind}> = ({kind}) => {
    switch (kind) {
        case 'line':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <polyline
                        points="8,44 30,32 54,36 78,18 110,12"
                        fill="none"
                        stroke="var(--g-color-line-brand)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <polyline
                        points="8,48 30,42 54,44 78,30 110,26"
                        fill="none"
                        stroke="var(--g-color-line-positive)"
                        strokeWidth="2"
                        strokeDasharray="3 3"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'bar':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <rect
                        x="10"
                        y="8"
                        width="96"
                        height="8"
                        rx="3"
                        fill="var(--g-color-base-info-heavy)"
                    />
                    <rect
                        x="10"
                        y="20"
                        width="74"
                        height="8"
                        rx="3"
                        fill="var(--g-color-base-info-heavy)"
                        opacity="0.8"
                    />
                    <rect
                        x="10"
                        y="32"
                        width="54"
                        height="8"
                        rx="3"
                        fill="var(--g-color-base-info-heavy)"
                        opacity="0.6"
                    />
                    <rect
                        x="10"
                        y="44"
                        width="32"
                        height="8"
                        rx="3"
                        fill="var(--g-color-base-info-heavy)"
                        opacity="0.4"
                    />
                </svg>
            );
        case 'donut':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <circle
                        cx="42"
                        cy="28"
                        r="18"
                        fill="none"
                        stroke="var(--g-color-base-generic-medium)"
                        strokeWidth="8"
                    />
                    <circle
                        cx="42"
                        cy="28"
                        r="18"
                        fill="none"
                        stroke="var(--g-color-line-brand)"
                        strokeWidth="8"
                        strokeDasharray="58 114"
                        transform="rotate(-90 42 28)"
                    />
                    <circle
                        cx="42"
                        cy="28"
                        r="18"
                        fill="none"
                        stroke="var(--g-color-line-positive)"
                        strokeWidth="8"
                        strokeDasharray="32 114"
                        strokeDashoffset="-60"
                        transform="rotate(-90 42 28)"
                    />
                    <rect
                        x="74"
                        y="16"
                        width="34"
                        height="5"
                        rx="2"
                        fill="var(--g-color-line-generic-hover)"
                    />
                    <rect
                        x="74"
                        y="26"
                        width="28"
                        height="5"
                        rx="2"
                        fill="var(--g-color-line-generic-hover)"
                    />
                    <rect
                        x="74"
                        y="36"
                        width="22"
                        height="5"
                        rx="2"
                        fill="var(--g-color-line-generic-hover)"
                    />
                </svg>
            );
        case 'metric':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <rect
                        x="14"
                        y="10"
                        width="42"
                        height="6"
                        rx="2"
                        fill="var(--g-color-line-generic-hover)"
                    />
                    <text
                        x="14"
                        y="42"
                        fill="var(--g-color-text-brand)"
                        fontSize="24"
                        fontWeight="700"
                        fontFamily="inherit"
                    >
                        42.8K
                    </text>
                </svg>
            );
        case 'pivot':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <rect
                        x="8"
                        y="8"
                        width="104"
                        height="10"
                        rx="2"
                        fill="var(--g-color-base-info-light)"
                    />
                    <rect
                        x="8"
                        y="21"
                        width="28"
                        height="28"
                        rx="2"
                        fill="var(--g-color-base-generic-hover)"
                    />
                    <rect
                        x="40"
                        y="21"
                        width="34"
                        height="12"
                        rx="2"
                        fill="var(--g-color-base-positive-light)"
                    />
                    <rect
                        x="78"
                        y="21"
                        width="34"
                        height="12"
                        rx="2"
                        fill="var(--g-color-base-warning-light)"
                    />
                    <rect
                        x="40"
                        y="37"
                        width="34"
                        height="12"
                        rx="2"
                        fill="var(--g-color-base-generic)"
                    />
                    <rect
                        x="78"
                        y="37"
                        width="34"
                        height="12"
                        rx="2"
                        fill="var(--g-color-base-positive-light)"
                    />
                </svg>
            );
        case 'table':
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <rect
                        x="8"
                        y="8"
                        width="104"
                        height="9"
                        rx="2"
                        fill="var(--g-color-base-generic-medium)"
                    />
                    <rect
                        x="8"
                        y="21"
                        width="104"
                        height="7"
                        rx="2"
                        fill="var(--g-color-base-generic)"
                    />
                    <rect
                        x="8"
                        y="32"
                        width="104"
                        height="7"
                        rx="2"
                        fill="var(--g-color-base-generic-hover)"
                    />
                    <rect
                        x="8"
                        y="43"
                        width="104"
                        height="7"
                        rx="2"
                        fill="var(--g-color-base-generic)"
                    />
                </svg>
            );
        case 'column':
        default:
            return (
                <svg viewBox="0 0 120 56" className={b('svg')} aria-hidden="true">
                    <rect
                        x="14"
                        y="28"
                        width="14"
                        height="20"
                        rx="2"
                        fill="var(--g-color-base-info-heavy)"
                    />
                    <rect
                        x="14"
                        y="18"
                        width="14"
                        height="9"
                        rx="2"
                        fill="var(--g-color-base-positive-heavy)"
                    />
                    <rect
                        x="38"
                        y="22"
                        width="14"
                        height="26"
                        rx="2"
                        fill="var(--g-color-base-info-heavy)"
                    />
                    <rect
                        x="38"
                        y="10"
                        width="14"
                        height="11"
                        rx="2"
                        fill="var(--g-color-base-positive-heavy)"
                    />
                    <rect
                        x="62"
                        y="30"
                        width="14"
                        height="18"
                        rx="2"
                        fill="var(--g-color-base-info-heavy)"
                    />
                    <rect
                        x="62"
                        y="16"
                        width="14"
                        height="13"
                        rx="2"
                        fill="var(--g-color-base-positive-heavy)"
                    />
                    <rect
                        x="86"
                        y="18"
                        width="14"
                        height="30"
                        rx="2"
                        fill="var(--g-color-base-info-heavy)"
                    />
                    <rect
                        x="86"
                        y="8"
                        width="14"
                        height="9"
                        rx="2"
                        fill="var(--g-color-base-positive-heavy)"
                    />
                </svg>
            );
    }
};

export type WizardTemplatesButtonProps = {
    entry?: WidgetData;
};

export const WizardTemplatesButton: React.FC<WizardTemplatesButtonProps> = ({entry}) => {
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [applyingId, setApplyingId] = React.useState<string | null>(null);

    const dataset = useSelector(selectDataset);
    const datasetId = useSelector(selectDatasetId);
    const dimensions = useSelector(selectDimensions);
    const measures = useSelector(selectMeasures);

    const hasDataset = Boolean(datasetId && (dimensions.length > 0 || measures.length > 0));

    const picked = React.useMemo(
        () => pickSmartDatasetFields(dimensions, measures),
        [dimensions, measures],
    );

    const datasetName = React.useMemo(() => {
        if (!dataset) {
            return '';
        }
        const key = dataset.key || '';
        const parts = key.split('/').filter(Boolean);
        return parts[parts.length - 1] || dataset.id || '';
    }, [dataset]);

    const handleSelectTemplate = React.useCallback(
        async (template: WizardChartTemplate) => {
            if (!hasDataset || applyingId) {
                return;
            }
            setApplyingId(template.id);
            try {
                const result = await (dispatch(
                    applyWizardTemplate(template),
                ) as unknown as Promise<{
                    applied: boolean;
                    summary: string;
                }>);
                if (result?.applied) {
                    setOpen(false);
                    toaster.add({
                        name: 'wizard-template-applied',
                        theme: 'success',
                        title: `Шаблон «${template.title}» применён`,
                        content: result.summary
                            ? `${result.summary} · Можно отменить через ⌘Z`
                            : 'Действие можно отменить через ⌘Z',
                        autoHiding: 4000,
                    });
                } else {
                    toaster.add({
                        name: 'wizard-template-empty',
                        theme: 'warning',
                        title: 'Не удалось применить шаблон',
                        content: result?.summary || 'Выберите датасет слева',
                        autoHiding: 3500,
                    });
                }
            } catch (error) {
                toaster.add({
                    name: 'wizard-template-error',
                    theme: 'danger',
                    title: 'Ошибка при применении шаблона',
                    content: error instanceof Error ? error.message : 'Попробуйте ещё раз',
                    autoHiding: 4000,
                });
            } finally {
                setApplyingId(null);
            }
        },
        [applyingId, dispatch, hasDataset],
    );

    const buildJsEditorUrl = React.useCallback(
        (editorTemplateName: 'dataset-v2-table' | 'dataset-v2-gravity') => {
            const workbookId = entry?.workbookId;
            const basePath = workbookId
                ? `/workbooks/${workbookId}/editor/draft/${editorTemplateName}`
                : `/editor/draft/${editorTemplateName}`;
            const params = new URLSearchParams();
            if (datasetId) {
                params.set('datasetId', datasetId);
            }
            const columnNames =
                editorTemplateName === 'dataset-v2-gravity'
                    ? [
                          picked.dateField?.title || picked.categoryFields[0]?.title,
                          picked.measureCandidate?.title,
                      ].filter((v): v is string => Boolean(v))
                    : picked.flatTableFields
                          .slice(0, 5)
                          .map((f) => f.title)
                          .filter(Boolean);

            if (columnNames.length > 0) {
                params.set('columns', columnNames.join(','));
            }
            const qs = params.toString();
            return qs ? `${basePath}?${qs}` : basePath;
        },
        [datasetId, entry?.workbookId, picked],
    );

    return (
        <React.Fragment>
            <ActionTooltip title="Быстро собрать график из готового шаблона по полям датасета">
                <Button
                    view="normal"
                    size="m"
                    onClick={() => setOpen(true)}
                    className={b('trigger')}
                    qa="action-button-wizard-templates"
                >
                    <Icon data={LayoutHeaderCellsLarge} size={16} />
                    Шаблоны
                </Button>
            </ActionTooltip>

            <Dialog
                open={open}
                onClose={() => !applyingId && setOpen(false)}
                className={b()}
                qa="wizard-templates-dialog"
            >
                <Dialog.Header caption="Умные шаблоны чарта" />
                <Dialog.Body>
                    <div className={b('meta-bar')}>
                        {hasDataset ? (
                            <div className={b('detected')}>
                                <span className={b('dataset-badge')}>
                                    Датасет: <strong>{datasetName || datasetId}</strong>
                                </span>
                                <span className={b('detected-fields')}>
                                    {picked.dateField && `Дата: ${picked.dateField.title}`}
                                    {picked.dateField && picked.categoryFields[0] && ' · '}
                                    {picked.categoryFields[0] &&
                                        `Категория: ${picked.categoryFields[0].title}`}
                                    {(picked.dateField || picked.categoryFields[0]) &&
                                        picked.measureCandidate &&
                                        ' · '}
                                    {picked.measureCandidate &&
                                        `Метрика: ${picked.measureCandidate.title}`}
                                </span>
                            </div>
                        ) : (
                            <div className={b('empty-warn')}>
                                Сначала выберите датасет на панели слева — шаблоны автоматически
                                подберут дату, категории и метрики.
                            </div>
                        )}
                    </div>

                    <div className={b('grid')}>
                        {WIZARD_CHART_TEMPLATES.map((tpl) => {
                            const isApplying = applyingId === tpl.id;
                            return (
                                <button
                                    key={tpl.id}
                                    type="button"
                                    className={b('card', {disabled: !hasDataset})}
                                    disabled={!hasDataset || Boolean(applyingId)}
                                    data-qa={tpl.qa}
                                    onClick={() => handleSelectTemplate(tpl)}
                                >
                                    <div className={b('preview')}>
                                        {isApplying ? (
                                            <Loader size="s" />
                                        ) : (
                                            <ChartPreviewSvg kind={tpl.previewKind} />
                                        )}
                                    </div>
                                    <div className={b('card-head')}>
                                        <span className={b('card-title')}>{tpl.title}</span>
                                        <Label size="xs" theme={tpl.badgeTheme}>
                                            {tpl.badge}
                                        </Label>
                                    </div>
                                    <div className={b('card-desc')}>{tpl.description}</div>
                                </button>
                            );
                        })}
                    </div>

                    <div className={b('editor-bridge')}>
                        <div className={b('editor-bridge-info')}>
                            <strong>Нужен кастомный SQL / JS-чарт?</strong>
                            <span>
                                Откройте текущий датасет сразу в JS Editor с предзаполненным{' '}
                                <code>Editor.getId(&apos;DATASET&apos;)</code> и колонками.
                            </span>
                        </div>
                        <div className={b('editor-bridge-actions')}>
                            <Button
                                view="outlined"
                                size="m"
                                href={buildJsEditorUrl('dataset-v2-table')}
                                target="_blank"
                                qa="wizard-template-open-editor-table"
                            >
                                JS Таблица
                                <Icon data={ArrowUpRightFromSquare} size={14} />
                            </Button>
                            <Button
                                view="outlined"
                                size="m"
                                href={buildJsEditorUrl('dataset-v2-gravity')}
                                target="_blank"
                                qa="wizard-template-open-editor-gravity"
                            >
                                JS Gravity Chart
                                <Icon data={ArrowUpRightFromSquare} size={14} />
                            </Button>
                        </div>
                    </div>
                </Dialog.Body>
            </Dialog>
        </React.Fragment>
    );
};

export default WizardTemplatesButton;
