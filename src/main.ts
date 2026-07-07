import { bootstrapApplication } from '@angular/platform-browser';
import '@ni/nimble-components/dist/esm/theme-provider';
import '@ni/nimble-components/dist/esm/label-provider/core';
import '@ni/nimble-components/dist/esm/label-provider/table';
import '@ni/nimble-components/dist/esm/button';
import '@ni/nimble-components/dist/esm/banner';
import '@ni/nimble-components/dist/esm/card';
import '@ni/nimble-components/dist/esm/select';
import '@ni/nimble-components/dist/esm/list-option';
import '@ni/nimble-components/dist/esm/text-field';
import '@ni/nimble-components/dist/esm/table';
import '@ni/nimble-components/dist/esm/table-column/text';
import '@ni/nimble-components/dist/esm/table-column/anchor';
import '@ni/nimble-components/dist/esm/table-column/menu-button';
import '@ni/nimble-components/dist/esm/toolbar';
import '@ni/nimble-components/dist/esm/menu';
import '@ni/nimble-components/dist/esm/menu-item';
import '@ni/nimble-components/dist/esm/spinner';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
