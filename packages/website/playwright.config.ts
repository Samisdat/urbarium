import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const executablePath = process.env.CHROMIUM_PATH;

export default defineConfig({
    testDir: './e2e',
    forbidOnly: true,
    retries: 0,
    use: {
        baseURL: `http://127.0.0.1:${port}`,
        launchOptions: executablePath === undefined ? {} : { executablePath },
    },
    projects: [
        { name: 'phone', use: devices['Pixel 7'] },
        { name: 'desktop', use: devices['Desktop Chrome'] },
    ],
    // Tests the exported files, the same ones Vercel serves. Run `pnpm build` first.
    webServer: { command: `pnpm exec serve out --listen ${port} --no-clipboard`, port, reuseExistingServer: false },
});
