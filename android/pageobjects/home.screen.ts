import AppScreen from './app.screen';

/**
 * Page object for the Pulse app's first/home screen.
 *
 * The selectors below are placeholders — update the accessibility ids / texts
 * to match the actual Pulse app UI. Use `npm run android:inspector` (Appium
 * Inspector) to discover real element locators on a running device.
 */
class HomeScreen extends AppScreen {
  async isLoaded(): Promise<boolean> {
    // TODO: replace "Pulse" with a stable element on the launch screen.
    const el = await this.byText('Pulse');
    return el.isDisplayed();
  }
}

export default new HomeScreen();
