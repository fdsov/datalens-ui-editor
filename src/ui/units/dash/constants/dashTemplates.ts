import {generateUniqId} from '@gravity-ui/dashkit/helpers';
import type {
    DashData,
    DashTab,
    DashTabItem,
    DashTabItemText,
    DashTabItemTitle,
    DashTabLayout,
} from 'shared';
import {DashTabItemTitleSizes, DashTabItemType} from 'shared';

import {getUniqIdsFromDashData} from '../modules/helpers';

export type DashTemplateBlockVisualKind = 'title' | 'filter' | 'kpi' | 'chart' | 'table' | 'info';

export type DashTemplateBlock = {
    visualKind: DashTemplateBlockVisualKind;
    itemType: DashTabItemType.Title | DashTabItemType.Text;
    text: string;
    titleSize?: (typeof DashTabItemTitleSizes)[keyof typeof DashTabItemTitleSizes];
    showInTOC?: boolean;
    x: number;
    y: number;
    w: number;
    h: number;
};

export type DashTemplateTab = {
    title: string;
    blocks: DashTemplateBlock[];
};

export type DashLayoutTemplate = {
    id: string;
    qa: string;
    title: string;
    badge: string;
    badgeTheme: 'info' | 'success' | 'warning' | 'normal';
    description: string;
    tabs: DashTemplateTab[];
};

export type ApplyDashTemplateMode = 'append' | 'replace';

const DEFAULT_NAMESPACE = 'default';

export const DASH_LAYOUT_TEMPLATES: DashLayoutTemplate[] = [
    {
        id: 'executive-overview',
        qa: 'dash-template-executive-overview',
        title: 'Executive Overview',
        badge: 'KPI',
        badgeTheme: 'info',
        description:
            'Универсальный обзорный дашборд: шапка, панель фильтров, 4 KPI-карточки, 2 широких графика и детальная таблица.',
        tabs: [
            {
                title: 'Обзор',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Executive Overview — Ключевые показатели',
                        titleSize: DashTabItemTitleSizes.L,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Фильтры:** замените этот блок на селекторы *Период*, *Страна*, *Источник трафика* и свяжите их с чартами.',
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 3,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 1 · Выручка\nЗамените на индикатор или JS-метрику',
                        x: 0,
                        y: 5,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 2 · Депозиты\nЗамените на индикатор или JS-метрику',
                        x: 9,
                        y: 5,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 3 · Активные игроки\nЗамените на индикатор или JS-метрику',
                        x: 18,
                        y: 5,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 4 · Конверсия\nЗамените на индикатор или JS-метрику',
                        x: 27,
                        y: 5,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Основной тренд во времени\nДобавьте линейный или столбчатый график по дням/месяцам.',
                        x: 0,
                        y: 10,
                        w: 18,
                        h: 12,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Разбивка по каналам / странам\nДобавьте сравнительный график или диаграмму долей.',
                        x: 18,
                        y: 10,
                        w: 18,
                        h: 12,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Детальная сводная таблица\nДобавьте сводную таблицу (Wizard или JS Editor table_node).',
                        x: 0,
                        y: 22,
                        w: 36,
                        h: 14,
                    },
                ],
            },
        ],
    },
    {
        id: 'retention-cohorts',
        qa: 'dash-template-retention-cohorts',
        title: 'Retention & Когорты',
        badge: 'Когорты',
        badgeTheme: 'success',
        description:
            'Сетка под когортный анализ: фильтры, высокий блок под Heatmap во всю ширину и 2 графика динамики D1/D7/D30 и FTD.',
        tabs: [
            {
                title: 'Retention',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Когортный анализ & Retention',
                        titleSize: DashTabItemTitleSizes.L,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Панель фильтров:** добавьте селекторы *Гранулярность (дни/недели)*, *Месяц*, *Страна*, *Источник*, *Метрика*.',
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 3,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Когортный Heatmap\nЗамените на JS Editor `table_node` (тепловая карта когорт D1 / D3 / D7 / D14 / D30).',
                        x: 0,
                        y: 5,
                        w: 36,
                        h: 16,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Динамика Retention (D1 / D7 / D30)\nДобавьте линейный график по когортам.',
                        x: 0,
                        y: 21,
                        w: 18,
                        h: 12,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Размер когорт и FTD\nДобавьте график регистраций и конверсии в первый депозит.',
                        x: 18,
                        y: 21,
                        w: 18,
                        h: 12,
                    },
                ],
            },
        ],
    },
    {
        id: 'plan-vs-fact',
        qa: 'dash-template-plan-vs-fact',
        title: 'План vs Факт / Финансы',
        badge: 'Финансы',
        badgeTheme: 'warning',
        description:
            'Финансовый и P&L-отчёт: 3 блока (План / Факт / Отклонение), 2 графика выполнения и детализация по статьям.',
        tabs: [
            {
                title: 'План vs Факт',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'План vs Факт · Финансовая сводка',
                        titleSize: DashTabItemTitleSizes.L,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Фильтры:** *Отчётный месяц*, *Направление*, *Валюта / Гео*.',
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 3,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### План\nЗамените на плановый индикатор периода',
                        x: 0,
                        y: 5,
                        w: 12,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### Факт\nЗамените на фактический индикатор периода',
                        x: 12,
                        y: 5,
                        w: 12,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### Выполнение / Отклонение %\nЗамените на дельту (Факт − План)',
                        x: 24,
                        y: 5,
                        w: 12,
                        h: 5,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Выполнение плана по месяцам\nДобавьте комбинированный график План + Факт.',
                        x: 0,
                        y: 10,
                        w: 18,
                        h: 12,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Структура отклонений\nДобавьте водопадную/столбчатую разбивку по драйверам.',
                        x: 18,
                        y: 10,
                        w: 18,
                        h: 12,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Детализация P&L / по статьям и каналам\nДобавьте таблицу с планом, фактом, прогнозом и отклонением.',
                        x: 0,
                        y: 22,
                        w: 36,
                        h: 14,
                    },
                ],
            },
        ],
    },
    {
        id: 'acquisition-funnel',
        qa: 'dash-template-acquisition-funnel',
        title: 'Воронка и Привлечение',
        badge: 'Воронка',
        badgeTheme: 'info',
        description:
            'Аналитика трафика и конверсий: воронка слева (40%), тренд конверсии справа (60%) и разбивка по источникам/партнёрам.',
        tabs: [
            {
                title: 'Привлечение',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Воронка привлечения и партнёры',
                        titleSize: DashTabItemTitleSizes.L,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Фильтры:** *Период*, *Канал*, *Партнёр / Менеджер*, *Страна*.',
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 3,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Воронка конверсии\nКлики → Регистрации → FTD → Повторные депозиты.',
                        x: 0,
                        y: 5,
                        w: 14,
                        h: 13,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Динамика конверсии в FTD во времени\nДобавьте тренд CR% и стоимости привлечения (CPA).',
                        x: 14,
                        y: 5,
                        w: 22,
                        h: 13,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Топ источников трафика\nДобавьте барчарт по объёму FTD / депозитов.',
                        x: 0,
                        y: 18,
                        w: 16,
                        h: 13,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Детализация по партнёрам и кампаниям\nДобавьте таблицу: реги, FTD, depvol, GGR/NGR, ROI.',
                        x: 16,
                        y: 18,
                        w: 20,
                        h: 13,
                    },
                ],
            },
        ],
    },
    {
        id: 'ops-monitoring',
        qa: 'dash-template-ops-monitoring',
        title: 'Оперативный мониторинг (2×2)',
        badge: 'Мониторинг',
        badgeTheme: 'normal',
        description:
            'Компактная сетка 2×2 из 4 равнозначных графиков, блок фильтров + инфо-плашка и нижняя таблица аномалий.',
        tabs: [
            {
                title: 'Мониторинг',
                blocks: [
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Фильтры мониторинга:** *Период (последние 24ч / 7д)*, *Сервис / Источник*.',
                        x: 0,
                        y: 0,
                        w: 24,
                        h: 3,
                    },
                    {
                        visualKind: 'info',
                        itemType: DashTabItemType.Text,
                        text: 'ℹ️ **Регламент:** данные кэшируются на 1ч. Для проверки свежака нажмите **«Обновить»** в шапке.',
                        x: 24,
                        y: 0,
                        w: 12,
                        h: 3,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Метрика 1\nДобавьте график',
                        x: 0,
                        y: 3,
                        w: 18,
                        h: 11,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Метрика 2\nДобавьте график',
                        x: 18,
                        y: 3,
                        w: 18,
                        h: 11,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Метрика 3\nДобавьте график',
                        x: 0,
                        y: 14,
                        w: 18,
                        h: 11,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Метрика 4\nДобавьте график',
                        x: 18,
                        y: 14,
                        w: 18,
                        h: 11,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Последние события и аномалии\nДобавьте таблицу логов / отклонений.',
                        x: 0,
                        y: 25,
                        w: 36,
                        h: 12,
                    },
                ],
            },
        ],
    },
    {
        id: 'multi-tab-report',
        qa: 'dash-template-multi-tab-report',
        title: 'Отчёт с 3 вкладками',
        badge: '3 вкладки',
        badgeTheme: 'success',
        description:
            'Сразу создаёт 3 готовые вкладки: «Обзор» (4 KPI + 2 графика), «Детализация» (фильтры + таблица) и «Справка» (глоссарий метрик).',
        tabs: [
            {
                title: 'Обзор',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Обзор ключевых метрик',
                        titleSize: DashTabItemTitleSizes.L,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 1\nЗамените на индикатор',
                        x: 0,
                        y: 2,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 2\nЗамените на индикатор',
                        x: 9,
                        y: 2,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 3\nЗамените на индикатор',
                        x: 18,
                        y: 2,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'kpi',
                        itemType: DashTabItemType.Text,
                        text: '#### KPI 4\nЗамените на индикатор',
                        x: 27,
                        y: 2,
                        w: 9,
                        h: 5,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Динамика основного показателя\nДобавьте трендовый график.',
                        x: 0,
                        y: 7,
                        w: 18,
                        h: 13,
                    },
                    {
                        visualKind: 'chart',
                        itemType: DashTabItemType.Text,
                        text: '### Разбивка по сегментам\nДобавьте сравнительный график.',
                        x: 18,
                        y: 7,
                        w: 18,
                        h: 13,
                    },
                ],
            },
            {
                title: 'Детализация',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Детальная таблица данных',
                        titleSize: DashTabItemTitleSizes.M,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'filter',
                        itemType: DashTabItemType.Text,
                        text: '**Фильтры детализации:** добавьте селекторы для глубокого среза данных.',
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 3,
                    },
                    {
                        visualKind: 'table',
                        itemType: DashTabItemType.Text,
                        text: '### Полная таблица\nДобавьте таблицу с экспортом и сортировкой.',
                        x: 0,
                        y: 5,
                        w: 36,
                        h: 18,
                    },
                ],
            },
            {
                title: 'Справка',
                blocks: [
                    {
                        visualKind: 'title',
                        itemType: DashTabItemType.Title,
                        text: 'Справка и глоссарий метрик',
                        titleSize: DashTabItemTitleSizes.M,
                        showInTOC: true,
                        x: 0,
                        y: 0,
                        w: 36,
                        h: 2,
                    },
                    {
                        visualKind: 'info',
                        itemType: DashTabItemType.Text,
                        text: [
                            '### Описание источников и метрик',
                            '',
                            '| Метрика | Формула / определение | Источник |',
                            '| --- | --- | --- |',
                            '| **FTD** | Первый успешный депозит пользователя | `partners.players_report` |',
                            '| **DepVol** | Сумма всех депозитов за выбранный период | `partners.players_report` |',
                            '| **GGR / NGR** | Валовый / чистый игровой доход | `finance.summary` |',
                            '',
                            '**Владелец дашборда:** укажите ответственного аналитика и расписание обновления витрин.',
                        ].join('\n'),
                        x: 0,
                        y: 2,
                        w: 36,
                        h: 14,
                    },
                ],
            },
        ],
    },
];

function buildItemsAndLayoutForBlocks({
    blocks,
    salt,
    counter,
    usedIds,
    yOffset,
}: {
    blocks: DashTemplateBlock[];
    salt: string;
    counter: number;
    usedIds: string[];
    yOffset: number;
}): {items: DashTabItem[]; layout: DashTabLayout[]; counter: number} {
    let nextCounter = counter;
    const items: DashTabItem[] = [];
    const layout: DashTabLayout[] = [];

    blocks.forEach((blockDef) => {
        const uniq = generateUniqId({salt, counter: nextCounter, ids: usedIds});
        nextCounter = uniq.counter;
        usedIds.push(uniq.id);

        if (blockDef.itemType === DashTabItemType.Title) {
            const titleItem: DashTabItemTitle = {
                id: uniq.id,
                namespace: DEFAULT_NAMESPACE,
                type: DashTabItemType.Title,
                data: {
                    text: blockDef.text,
                    size: blockDef.titleSize || DashTabItemTitleSizes.L,
                    showInTOC: blockDef.showInTOC ?? true,
                },
            };
            items.push(titleItem);
        } else {
            const textItem: DashTabItemText = {
                id: uniq.id,
                namespace: DEFAULT_NAMESPACE,
                type: DashTabItemType.Text,
                data: {
                    text: blockDef.text,
                    autoHeight: false,
                },
            };
            items.push(textItem);
        }

        layout.push({
            i: uniq.id,
            x: blockDef.x,
            y: blockDef.y + yOffset,
            w: blockDef.w,
            h: blockDef.h,
        });
    });

    return {items, layout, counter: nextCounter};
}

export function buildDashDataWithTemplate({
    dashData,
    currentTabId,
    template,
    mode,
}: {
    dashData: DashData;
    currentTabId: string | null;
    template: DashLayoutTemplate;
    mode: ApplyDashTemplateMode;
}): {tabs: DashTab[]; counter: number; tabId: string} {
    const salt = dashData.salt || '0.1';
    let counter = dashData.counter || 0;
    const usedIds = [...getUniqIdsFromDashData(dashData)];
    const existingTabs = dashData.tabs || [];
    const currentIndex = Math.max(
        0,
        existingTabs.findIndex((t) => t.id === currentTabId),
    );
    const currentTab = existingTabs[currentIndex];

    if (template.tabs.length > 1) {
        const createdTabs: DashTab[] = template.tabs.map((tplTab) => {
            const tabUniq = generateUniqId({salt, counter, ids: usedIds});
            counter = tabUniq.counter;
            usedIds.push(tabUniq.id);

            const built = buildItemsAndLayoutForBlocks({
                blocks: tplTab.blocks,
                salt,
                counter,
                usedIds,
                yOffset: 0,
            });
            counter = built.counter;

            return {
                id: tabUniq.id,
                title: tplTab.title,
                items: built.items,
                layout: built.layout,
                aliases: {},
                connections: [],
            };
        });

        const isSingleEmptyTab =
            existingTabs.length === 1 && (existingTabs[0]?.items?.length || 0) === 0;
        const shouldReplaceAll = mode === 'replace' || isSingleEmptyTab;
        const nextTabs = shouldReplaceAll ? createdTabs : [...existingTabs, ...createdTabs];

        return {
            tabs: nextTabs,
            counter,
            tabId: createdTabs[0].id,
        };
    }

    const templateTab = template.tabs[0];
    const existingItems = currentTab?.items || [];
    const existingLayout = currentTab?.layout || [];
    const shouldAppend = mode === 'append' && existingItems.length > 0;
    const yOffset = shouldAppend
        ? existingLayout.reduce((maxY, l) => Math.max(maxY, (l.y || 0) + (l.h || 0)), 0)
        : 0;

    const built = buildItemsAndLayoutForBlocks({
        blocks: templateTab.blocks,
        salt,
        counter,
        usedIds,
        yOffset,
    });
    counter = built.counter;

    if (!currentTab) {
        const tabUniq = generateUniqId({salt, counter, ids: usedIds});
        counter = tabUniq.counter;
        const freshTab: DashTab = {
            id: tabUniq.id,
            title: templateTab.title,
            items: built.items,
            layout: built.layout,
            aliases: {},
            connections: [],
        };
        return {
            tabs: [freshTab],
            counter,
            tabId: freshTab.id,
        };
    }

    const updatedTab: DashTab = {
        ...currentTab,
        items: shouldAppend ? [...existingItems, ...built.items] : built.items,
        layout: shouldAppend ? [...existingLayout, ...built.layout] : built.layout,
        connections: shouldAppend ? currentTab.connections || [] : [],
    };

    const nextTabs = existingTabs.map((t, idx) => (idx === currentIndex ? updatedTab : t));

    return {
        tabs: nextTabs,
        counter,
        tabId: updatedTab.id,
    };
}
