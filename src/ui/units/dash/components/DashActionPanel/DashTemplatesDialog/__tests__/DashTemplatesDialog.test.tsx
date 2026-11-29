import React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createStore} from 'redux';

import {applyDashLayoutTemplate} from '../../../../store/actions/dashTyped';
import {DashTemplatesButton} from '../DashTemplatesDialog';

jest.mock('../../../../store/actions/dashTyped', () => ({
    applyDashLayoutTemplate: jest.fn(() => ({type: 'MOCK_APPLY_TEMPLATE'})),
}));

const mockedApplyDashLayoutTemplate = applyDashLayoutTemplate as jest.Mock;

function renderWithStore(tabItemsCount: number) {
    const items = Array.from({length: tabItemsCount}, (_, i) => ({id: `item-${i}`}));
    const store = createStore(() => ({
        dash: {
            tabId: 'tab-1',
            data: {
                tabs: [{id: 'tab-1', title: 'Tab 1', items}],
            },
        },
    }));

    return render(
        <ThemeProvider theme="light">
            <Provider store={store}>
                <DashTemplatesButton />
            </Provider>
        </ThemeProvider>,
    );
}

describe('DashTemplatesButton', () => {
    beforeEach(() => {
        mockedApplyDashLayoutTemplate.mockClear();
    });

    it('opens dialog with 6 templates and applies selected template in replace mode when tab is empty', () => {
        const {getByTestId, queryByText} = renderWithStore(0);

        fireEvent.click(getByTestId('action-button-dash-templates'));
        expect(getByTestId('dash-templates-dialog')).toBeTruthy();
        expect(queryByText('Добавить ниже')).toBeNull();

        fireEvent.click(getByTestId('dash-template-executive-overview'));

        expect(mockedApplyDashLayoutTemplate).toHaveBeenCalledTimes(1);
        expect(mockedApplyDashLayoutTemplate).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: 'replace',
                template: expect.objectContaining({id: 'executive-overview'}),
            }),
        );
    });

    it('shows append/replace toggle when tab has items and defaults to append mode', () => {
        const {getByTestId, getByText} = renderWithStore(2);

        fireEvent.click(getByTestId('action-button-dash-templates'));
        expect(getByText('Добавить ниже')).toBeTruthy();
        expect(getByText('Заменить вкладку')).toBeTruthy();

        fireEvent.click(getByTestId('dash-template-retention-cohorts'));

        expect(mockedApplyDashLayoutTemplate).toHaveBeenCalledTimes(1);
        expect(mockedApplyDashLayoutTemplate).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: 'append',
                template: expect.objectContaining({id: 'retention-cohorts'}),
            }),
        );
    });
});
