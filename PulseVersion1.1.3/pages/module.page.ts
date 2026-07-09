import { Page } from '@playwright/test';
import { BasePage } from './base.page';
import { RouteInfo } from '../data/routes';

/**
 * Generic module page — any route whose validation is limited to "loads with the
 * expected title + heading". Specialised pages extend BasePage directly.
 */
export class ModulePage extends BasePage {
  constructor(page: Page, route: RouteInfo) {
    super(page, route);
  }
}
