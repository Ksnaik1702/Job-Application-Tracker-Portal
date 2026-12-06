import {defineConfig,devices} from '@playwright/test';
const baseURL=process.env.BASE_URL||'http://localhost:3000';
export default defineConfig({testDir:'./tests',fullyParallel:true,reporter:'list',use:{baseURL,trace:'retain-on-failure'},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}],webServer:{command:'npm run dev -- --hostname 127.0.0.1',url:baseURL,reuseExistingServer:!process.env.CI,timeout:120000}});
