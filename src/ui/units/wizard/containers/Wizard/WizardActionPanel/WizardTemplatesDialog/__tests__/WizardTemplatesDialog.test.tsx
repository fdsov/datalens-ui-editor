import React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render, waitFor} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createStore} from 'redux';
import {DATASET_FIELD_TYPES, DatasetFieldType} from 'shared';

import {applyWizardTemplate} from '../../../../../actions/wizardTemplates';
import {WizardTemplatesButton} from '../WizardTemplatesDialog';

jest.mock('../../../../../actions/wizardTemplates', () => ({
    applyWizardTemplate: jest.fn(() => ({type: 'MOCK_APPLY_WIZARD_TEMPLATE'})),
}));

const mockedApplyWizardTemplate = applyWizardTemplate as jest.Mock;

function renderWithStore(hasDataset: boolean) {
    const store = createStore(() => ({
        wizard: {
            dataset: {
                datasetId: hasDataset ? 'ds-123' : undefined,
                dataset: hasDataset ? {id: 'ds-123', key: 'Workbooks/retention_norms'} : undefined,
                dimensions: hasDataset
                    ? [
                          {
                              guid: 'd1',
                              title: 'cohort_month',
                              type: DatasetFieldType.Dimension,
                              data_type: DATASET_FIELD_TYPES.DATE,
                              hidden: false,
                          },
                          {
                              guid: 'd2',
                              title: 'channel',
                              type: DatasetFieldType.Dimension,
                              data_type: DATASET_FIELD_TYPES.STRING,
                              hidden: false,
                          },
                          {
                              guid: 'd3',
                              title: 'base_depvol',
                              type: DatasetFieldType.Dimension,
                              data_type: DATASET_FIELD_TYPES.FLOAT,
                              hidden: false,
                          },
                      ]
                    : [],
                measures: [],
            },
        },
    }));

    return render(
        <ThemeProvider theme="light">
            <Provider store={store}>
                <WizardTemplatesButton entry={{workbookId: 'wb-42'}} />
            </Provider>
        </ThemeProvider>,
    );
}

describe('WizardTemplatesButton', () => {
    beforeEach(() => {
        mockedApplyWizardTemplate.mockClear();
    });

    it('opens dialog, shows detected fields and JS Editor links, and dispatches template', async () => {
        const {getByTestId, getByText} = renderWithStore(true);

        fireEvent.click(getByTestId('action-button-wizard-templates'));
        expect(getByTestId('wizard-templates-dialog')).toBeTruthy();
        expect(getByText(/retention_norms/)).toBeTruthy();

        const jsTableLink = getByTestId('wizard-template-open-editor-table');
        expect(jsTableLink.getAttribute('href')).toContain(
            '/workbooks/wb-42/editor/draft/dataset-v2-table?datasetId=ds-123',
        );
        expect(jsTableLink.getAttribute('href')).toContain('columns=cohort_month');

        fireEvent.click(getByTestId('wizard-template-time-trend'));

        await waitFor(() => {
            expect(mockedApplyWizardTemplate).toHaveBeenCalledTimes(1);
        });
        expect(mockedApplyWizardTemplate).toHaveBeenCalledWith(
            expect.objectContaining({id: 'time-trend'}),
        );
    });

    it('disables template cards when no dataset is loaded', () => {
        const {getByTestId} = renderWithStore(false);

        fireEvent.click(getByTestId('action-button-wizard-templates'));
        const card = getByTestId('wizard-template-time-trend') as HTMLButtonElement;
        expect(card.disabled).toBe(true);
    });
});
