import React from 'react';

import {LayoutHeaderCellsLarge} from '@gravity-ui/icons';
import {
    ActionTooltip,
    Button,
    Dialog,
    Icon,
    Label,
    SegmentedRadioGroup,
    Toaster,
} from '@gravity-ui/uikit';
import block from 'bem-cn-lite';
import {useDispatch, useSelector} from 'react-redux';
import type {DatalensGlobalState} from 'ui';

import type {
    ApplyDashTemplateMode,
    DashLayoutTemplate,
    DashTemplateBlock,
} from '../../../constants/dashTemplates';
import {DASH_LAYOUT_TEMPLATES} from '../../../constants/dashTemplates';
import {applyDashLayoutTemplate} from '../../../store/actions/dashTyped';

import './DashTemplatesDialog.scss';

const b = block('dash-templates-dialog');
const toaster = new Toaster();

const WireframePreview: React.FC<{blocks: DashTemplateBlock[]}> = ({blocks}) => {
    const maxY = Math.max(
        1,
        blocks.reduce((acc, item) => Math.max(acc, item.y + item.h), 0),
    );

    return (
        <div className={b('wireframe')} aria-hidden="true">
            {blocks.map((item, idx) => (
                <div
                    key={idx}
                    className={b('wireframe-block', {kind: item.visualKind})}
                    style={{
                        left: `${(item.x / 36) * 100}%`,
                        width: `${(item.w / 36) * 100}%`,
                        top: `${(item.y / maxY) * 100}%`,
                        height: `${(item.h / maxY) * 100}%`,
                    }}
                />
            ))}
        </div>
    );
};

export const DashTemplatesButton: React.FC = () => {
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [mode, setMode] = React.useState<ApplyDashTemplateMode>('append');

    const currentTabHasItems = useSelector((state: DatalensGlobalState) => {
        const dash = state.dash;
        const tab = dash?.data?.tabs?.find((t) => t.id === dash.tabId);
        return Boolean(tab?.items && tab.items.length > 0);
    });

    const handleSelectTemplate = React.useCallback(
        (template: DashLayoutTemplate) => {
            const effectiveMode: ApplyDashTemplateMode = currentTabHasItems ? mode : 'replace';
            dispatch(applyDashLayoutTemplate({template, mode: effectiveMode}));
            setOpen(false);
            toaster.add({
                name: 'dash-template-applied',
                theme: 'success',
                title: `Макет «${template.title}» применён`,
                content: 'Действие можно отменить через ⌘Z',
                autoHiding: 3500,
            });
        },
        [currentTabHasItems, dispatch, mode],
    );

    return (
        <React.Fragment>
            <ActionTooltip title="Вставить готовый макет сетки на дашборд">
                <Button
                    view="normal"
                    size="m"
                    onClick={() => setOpen(true)}
                    qa="action-button-dash-templates"
                >
                    <Icon data={LayoutHeaderCellsLarge} size={16} />
                    Макеты
                </Button>
            </ActionTooltip>

            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                className={b()}
                qa="dash-templates-dialog"
            >
                <Dialog.Header caption="Макеты дашборда" />
                <Dialog.Body>
                    <div className={b('toolbar')}>
                        <span className={b('hint')}>
                            Выберите готовую 36-колоночную сетку — блоки с подсказками сразу встанут
                            на нужные места.
                        </span>
                        {currentTabHasItems && (
                            <SegmentedRadioGroup
                                size="s"
                                value={mode}
                                onUpdate={(val) => setMode(val as ApplyDashTemplateMode)}
                                options={[
                                    {value: 'append', content: 'Добавить ниже'},
                                    {value: 'replace', content: 'Заменить вкладку'},
                                ]}
                            />
                        )}
                    </div>

                    <div className={b('grid')}>
                        {DASH_LAYOUT_TEMPLATES.map((tpl) => (
                            <button
                                key={tpl.id}
                                type="button"
                                className={b('card')}
                                data-qa={tpl.qa}
                                onClick={() => handleSelectTemplate(tpl)}
                            >
                                <WireframePreview blocks={tpl.tabs[0].blocks} />
                                <div className={b('card-head')}>
                                    <span className={b('card-title')}>{tpl.title}</span>
                                    <Label size="xs" theme={tpl.badgeTheme}>
                                        {tpl.badge}
                                    </Label>
                                </div>
                                <div className={b('card-desc')}>{tpl.description}</div>
                            </button>
                        ))}
                    </div>
                </Dialog.Body>
            </Dialog>
        </React.Fragment>
    );
};

export default DashTemplatesButton;
