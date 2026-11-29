import type {DashData, DashTab} from 'shared';
import {DashTabItemTitleSizes, DashTabItemType} from 'shared';

import {DASH_LAYOUT_TEMPLATES, buildDashDataWithTemplate} from '../dashTemplates';

function makeBaseDashData(tabs: DashTab[]): DashData {
    return {
        counter: 10,
        salt: '0.12345',
        schemeVersion: 8,
        settings: {},
        tabs,
    } as unknown as DashData;
}

function makeEmptyTab(id = 'tab-1', title = 'Tab 1'): DashTab {
    return {
        id,
        title,
        items: [],
        layout: [],
        aliases: {},
        connections: [],
    };
}

function getTemplateById(id: string) {
    const found = DASH_LAYOUT_TEMPLATES.find((t) => t.id === id);
    if (!found) {
        throw new Error(`Template not found: ${id}`);
    }
    return found;
}

describe('dashTemplates', () => {
    it('defines 6 templates with valid non-overlapping 36-column grids', () => {
        expect(DASH_LAYOUT_TEMPLATES).toHaveLength(6);

        const ids = new Set<string>();
        const qas = new Set<string>();

        for (const tpl of DASH_LAYOUT_TEMPLATES) {
            expect(ids.has(tpl.id)).toBe(false);
            expect(qas.has(tpl.qa)).toBe(false);
            ids.add(tpl.id);
            qas.add(tpl.qa);
            expect(tpl.tabs.length).toBeGreaterThanOrEqual(1);

            for (const tab of tpl.tabs) {
                expect(tab.blocks.length).toBeGreaterThan(0);

                for (let i = 0; i < tab.blocks.length; i++) {
                    const a = tab.blocks[i];
                    expect(a.x).toBeGreaterThanOrEqual(0);
                    expect(a.y).toBeGreaterThanOrEqual(0);
                    expect(a.w).toBeGreaterThan(0);
                    expect(a.h).toBeGreaterThan(0);
                    expect(a.x + a.w).toBeLessThanOrEqual(36);

                    for (let j = i + 1; j < tab.blocks.length; j++) {
                        const b = tab.blocks[j];
                        const overlapsX = a.x < b.x + b.w && b.x < a.x + a.w;
                        const overlapsY = a.y < b.y + b.h && b.y < a.y + a.h;
                        expect(overlapsX && overlapsY).toBe(false);
                    }
                }
            }
        }
    });

    it('replaces an empty tab with unique item IDs and matching layout', () => {
        const template = getTemplateById('executive-overview');
        const dashData = makeBaseDashData([makeEmptyTab('tab-1')]);

        const result = buildDashDataWithTemplate({
            dashData,
            currentTabId: 'tab-1',
            template,
            mode: 'replace',
        });

        expect(result.tabId).toBe('tab-1');
        expect(result.tabs).toHaveLength(1);
        expect(result.counter).toBeGreaterThan(dashData.counter);

        const [tab] = result.tabs;
        expect(tab.items).toHaveLength(template.tabs[0].blocks.length);
        expect(tab.layout).toHaveLength(template.tabs[0].blocks.length);

        const itemIds = tab.items.map((item) => item.id);
        expect(new Set(itemIds).size).toBe(itemIds.length);
        expect(tab.layout.map((l) => l.i)).toEqual(itemIds);
        expect(tab.items[0].type).toBe(DashTabItemType.Title);
    });

    it('appends below existing items without ID collisions or overlap', () => {
        const template = getTemplateById('plan-vs-fact');
        const existingTab: DashTab = {
            id: 'tab-1',
            title: 'Existing',
            items: [
                {
                    id: 'existing-title',
                    namespace: 'default',
                    type: DashTabItemType.Title,
                    data: {
                        text: 'Old Title',
                        size: DashTabItemTitleSizes.L,
                        showInTOC: true,
                    },
                },
            ],
            layout: [{i: 'existing-title', x: 0, y: 0, w: 36, h: 4}],
            aliases: {},
            connections: [],
        };
        const dashData = makeBaseDashData([existingTab]);

        const result = buildDashDataWithTemplate({
            dashData,
            currentTabId: 'tab-1',
            template,
            mode: 'append',
        });

        const [tab] = result.tabs;
        expect(tab.items[0].id).toBe('existing-title');
        expect(tab.items).toHaveLength(1 + template.tabs[0].blocks.length);

        const appendedLayouts = tab.layout.slice(1);
        expect(Math.min(...appendedLayouts.map((l) => l.y))).toBe(4);

        const allIds = tab.items.map((item) => item.id);
        expect(new Set(allIds).size).toBe(allIds.length);
    });

    it('creates 3 tabs for multi-tab-report, replacing single empty tab or appending to non-empty dash', () => {
        const template = getTemplateById('multi-tab-report');

        // 1) Single empty tab -> replaced by 3 tabs
        const emptyDash = makeBaseDashData([makeEmptyTab('empty-tab')]);
        const replaced = buildDashDataWithTemplate({
            dashData: emptyDash,
            currentTabId: 'empty-tab',
            template,
            mode: 'append',
        });

        expect(replaced.tabs.map((t) => t.title)).toEqual(['Обзор', 'Детализация', 'Справка']);
        expect(replaced.tabId).toBe(replaced.tabs[0].id);

        // 2) Non-empty tab in append mode -> keeps existing tab and appends 3 new tabs
        const nonEmptyTab: DashTab = {
            ...makeEmptyTab('keep-tab', 'Основная'),
            items: [
                {
                    id: 'item-1',
                    namespace: 'default',
                    type: DashTabItemType.Text,
                    data: {text: 'hello', autoHeight: false},
                },
            ],
            layout: [{i: 'item-1', x: 0, y: 0, w: 12, h: 4}],
        };
        const nonEmptyDash = makeBaseDashData([nonEmptyTab]);
        const appended = buildDashDataWithTemplate({
            dashData: nonEmptyDash,
            currentTabId: 'keep-tab',
            template,
            mode: 'append',
        });

        expect(appended.tabs.map((t) => t.title)).toEqual([
            'Основная',
            'Обзор',
            'Детализация',
            'Справка',
        ]);
        expect(appended.tabId).toBe(appended.tabs[1].id);
    });
});
