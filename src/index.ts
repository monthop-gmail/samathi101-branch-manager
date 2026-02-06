import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { chromium, BrowserContext, Page } from "playwright";
import * as path from "path";
import * as os from "os";
import process from "process";

// --- Configuration ---
// TO THE USER: Please provide the correct URLs if these are not right.
const LOGIN_URL = "http://samathi101.com/";
const APPROVAL_URL = "https://samathi101.com/branch/9/invite";
const COURSE_URL = "https://samathi101.com/branch/9/course";
const NEWS_URL = "https://samathi101.com/branch/9/news";
const MEMBER_URL = "https://samathi101.com/branch/9/member";
const USER_DATA_DIR = process.env.BROWSER_DATA_DIR || path.join(process.cwd(), "user_data");

import * as fs from "fs";
const LOG_FILE_PATH = path.join("/mnt/c/opt/docker-test/triple-star", "mcp-server.log");

const logToFile = (message: string) => {
    const timestamp = new Date().toISOString();
    const logMsg = `[${timestamp}] ${message}\n`;
    try {
        fs.appendFileSync(LOG_FILE_PATH, logMsg);
    } catch (e) {
        console.error("Failed to log to file:", e);
    }
};

class SamathiApprovalServer {
    private server: Server;
    private browserContext: BrowserContext | null = null;
    private storagePath: string;

    constructor() {
        this.storagePath = path.join(USER_DATA_DIR, "storage.json");
        this.logToFile(`Server initializing [v6]...`);
        this.logToFile(`BROWSER_DATA_DIR from env: ${process.env.BROWSER_DATA_DIR}`);
        this.logToFile(`USER_DATA_DIR determined as: ${USER_DATA_DIR}`);
        this.server = new Server(
            {
                name: "samathi101-approval",
                version: "1.0.0",
            },
            {
                capabilities: {
                    tools: {},
                },
            }
        );

        this.setupHandlers();
    }

    private async getBrowserPage(): Promise<Page> {
        if (!this.browserContext) {
            console.error("Launching browser with profile:", USER_DATA_DIR);

            // Link to storageState if it exists
            const launchOptions: any = {
                headless: process.env.HEADLESS === "true",
                args: ["--no-sandbox", "--disable-setuid-sandbox"],
            };

            // If storage.json exists, use it for cross-platform cookies
            if (os.platform() !== "win32" && await this.fileExists(this.storagePath)) {
                console.error("Loading storage state from:", this.storagePath);
                launchOptions.storageState = this.storagePath;
            }

            try {
                this.browserContext = await chromium.launchPersistentContext(USER_DATA_DIR, launchOptions);
            } catch (error: any) {
                console.error("Failed to launch browser:", error.message);
                throw error;
            }
        }
        const pages = this.browserContext.pages();
        return pages.length > 0 ? pages[0] : await this.browserContext.newPage();
    }

    private setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
            tools: [
                {
                    name: "list_pending_students_v6",
                    description: "List students waiting for approval on samathi101.com [v6]",
                    inputSchema: {
                        type: "object",
                        properties: {},
                    },
                },
                {
                    name: "approve_student",
                    description: "Approve a student by their ID or name",
                    inputSchema: {
                        type: "object",
                        properties: {
                            studentName: {
                                type: "string",
                                description: "The name of the student to approve",
                            },
                        },
                        required: ["studentName"],
                    },
                },
                {
                    name: "list_courses",
                    description: "List courses for Branch 9",
                    inputSchema: { type: "object", properties: {} },
                },
                {
                    name: "list_news",
                    description: "List news/announcements for Branch 9",
                    inputSchema: { type: "object", properties: {} },
                },
                {
                    name: "list_members_v6",
                    description: "List members/staff for Branch 9 [v6]",
                    inputSchema: { type: "object", properties: {} },
                },
                {
                    name: "capture_screenshot",
                    description: "Capture a screenshot of a specific page or the default member page",
                    inputSchema: {
                        type: "object",
                        properties: {
                            url: {
                                type: "string",
                                description: "The URL to capture a screenshot of (optional)",
                            },
                        },
                    },
                },
                {
                    name: "add_course",
                    description: "Add a new course/training for Branch 9",
                    inputSchema: {
                        type: "object",
                        properties: {
                            name: { type: "string", description: "Course name (ชื่ออบรม)" },
                            details: { type: "string", description: "Course details (รายละเอียด) - supports rich text" },
                            organizer: { type: "string", description: "Organizer name (ผู้จัดคอร์สอบรม)" },
                            maxParticipants: { type: "number", description: "Maximum number of participants (จำนวนผู้เข้าร่วมสูงสุด)" },
                            startDate: { type: "string", description: "Start date and time (YYYY-MM-DD HH:mm)" },
                            endDate: { type: "string", description: "End date and time (YYYY-MM-DD HH:mm)" },
                            phone: { type: "string", description: "Organizer phone number (เบอร์โทรศัพท์ผู้จัดอบรม)" },
                            location: { type: "string", description: "Training location (สถานที่จัดคอร์สอบรม)" },
                            latitude: { type: "number", description: "Location latitude (ละติจูด)" },
                            longitude: { type: "number", description: "Location longitude (ลองจิจูด)" },
                            coverImagePath: { type: "string", description: "Path to cover image file (optional)" }
                        },
                        required: ["name", "details", "organizer", "maxParticipants", "startDate", "endDate", "phone", "location"]
                    }
                },
                {
                    name: "explore_page",
                    description: "Explore any URL on samathi101.com to discover tables, buttons, and text content",
                    inputSchema: {
                        type: "object",
                        properties: {
                            url: {
                                type: "string",
                                description: "The URL to explore",
                            },
                        },
                        required: ["url"],
                    },
                },
                {
                    name: "invite_member",
                    description: "Invite a member by generating a link or sending an invitation",
                    inputSchema: {
                        type: "object",
                        properties: {
                            keyword: { type: "string", description: "Phone number or Name to search for invitation" }
                        },
                        required: ["keyword"]
                    }
                },
                {
                    name: "add_member",
                    description: "Add a new member directly to Branch 9",
                    inputSchema: {
                        type: "object",
                        properties: {
                            firstName: { type: "string", description: "First Name (ชื่อ)" },
                            lastName: { type: "string", description: "Last Name (นามสกุล)" },
                            phone: { type: "string", description: "Phone Number (เบอร์โทรศัพท์)" },
                            gender: { type: "string", enum: ["male", "female", "none"], description: "Gender (ชาย/หญิง/ไม่ระบุ)" }
                        },
                        required: ["firstName", "lastName", "phone"]
                    }
                },
                {
                    name: "edit_branch",
                    description: "Edit Branch 9 details (images, address, contact, location)",
                    inputSchema: {
                        type: "object",
                        properties: {
                            branchName: { type: "string", description: "Branch Name (ชื่อสาขา)" },
                            address: { type: "string", description: "Address (ที่อยู่)" },
                            province: { type: "string", description: "Province (จังหวัด)" },
                            district: { type: "string", description: "District (เขต/อำเภอ)" },
                            subDistrict: { type: "string", description: "Sub-district (แขวง/ตำบล)" },
                            zipCode: { type: "string", description: "Zip Code (รหัสไปรษณีย์)" },
                            foundingDate: { type: "string", description: "Founding Date (วันที่ก่อตั้ง)" },
                            openingHours: { type: "string", description: "Opening Hours (วันและเวลาทำการสาขา)" },
                            contactName: { type: "string", description: "Contact Name (ชื่อผู้ติดต่อ)" },
                            contactPhone: { type: "string", description: "Contact Phone (เบอร์โทรผู้ติดต่อ)" },
                            details: { type: "string", description: "Branch Details (รายละเอียดสาขา) - Rich Text" },
                            latitude: { type: "string", description: "Latitude (ละติจูด)" },
                            longitude: { type: "string", description: "Longitude (ลองจิจูด)" },
                            coverImagePath: { type: "string", description: "Path to cover image file" },
                            logoPath: { type: "string", description: "Path to logo image file" }
                        }
                    }
                }
            ],
        }));

        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const page = await this.getBrowserPage();

            switch (request.params.name) {
                case "list_pending_students_v6":
                    return await this.handleListDiscovery(page, APPROVAL_URL);
                case "list_courses":
                    return await this.handleListDiscovery(page, COURSE_URL);
                case "list_news":
                    return await this.handleListDiscovery(page, NEWS_URL);
                case "list_members_v6":
                    return await this.handleListMembers(page);
                case "invite_member":
                    return await this.handleInviteMember(page, request.params.arguments?.keyword as string);
                case "add_member":
                    return await this.handleAddMember(page, request.params.arguments as any);
                case "edit_branch":
                    return await this.handleEditBranch(page, request.params.arguments as any);
                case "approve_student":
                    return await this.handleApproveStudent(page, request.params.arguments?.studentName as string);
                case "capture_screenshot":
                    return await this.handleCaptureScreenshot(page, request.params.arguments?.url as string);
                case "add_course":
                    return await this.handleAddCourse(page, request.params.arguments as any);
                case "explore_page":
                    return await this.handleListDiscovery(page, request.params.arguments?.url as string);
                default:
                    throw new Error(`Unknown tool: ${request.params.name}`);
            }
        });
    }

    private async handleCaptureScreenshot(page: Page, url?: string) {
        try {
            const targetUrl = url || MEMBER_URL;
            await page.goto(targetUrl);
            await page.waitForTimeout(3000);
            const screenshotPath = path.join(USER_DATA_DIR, `samathi-debug-${Date.now()}.png`);
            await page.screenshot({ path: screenshotPath, fullPage: true });

            return {
                content: [
                    {
                        type: "text",
                        text: `Screenshot captured inside container at: ${screenshotPath}\nTarget URL: ${targetUrl}\nLocal path should be in your 'user_data' folder.`,
                    },
                ],
            };
        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async getAuthToken(page: Page): Promise<string | null> {
        try {
            // Need to be on the domain to access localStorage
            if (page.url() === "about:blank") {
                await page.goto(MEMBER_URL);
                await page.waitForTimeout(2000);
            }

            return await page.evaluate(() => {
                // 1. Try direct token (simplest)
                const directToken = localStorage.getItem('access_token') || localStorage.getItem('token');
                if (directToken) return directToken.replace(/"/g, '');

                // 2. Try userData (nested)
                const userDataStr = localStorage.getItem('userData');
                if (!userDataStr) return null;
                try {
                    let val = JSON.parse(userDataStr);
                    if (typeof val === 'string') {
                        val = JSON.parse(val);
                    }
                    return val.accessToken || val.token || val.access_token || null;
                } catch { return null; }
            });
        } catch (e) {
            return null;
        }
    }

    private getInternalBranchId(): string {
        return "660"; // Branch 9 Internal ID
    }

    private async handleListMembers(page: Page) {
        try {
            // Ensure we are on the domain
            if (!page.url().includes("samathi101.com")) {
                await page.goto(MEMBER_URL);
            }

            // 1. Try API First
            const token = await this.getAuthToken(page);
            const branchId = this.getInternalBranchId();

            if (token) {
                this.logToFile("Attempting Member List via API...");
                const apiUrl = `https://api.samathi101.com/branch/${branchId}/member/front?page=1&limit=50`;

                const result = await page.evaluate(async ({ url, token }) => {
                    try {
                        const resp = await fetch(url, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        if (!resp.ok) return null;
                        return await resp.json();
                    } catch (e) {
                        return null;
                    }
                }, { url: apiUrl, token });

                if (result && result.data && result.data.member) {
                    const members = result.data.member;
                    const textSummary = members.map((m: any) =>
                        `- ${m.full_name} (ID: ${m.id}) | Type: ${m.role_name} | Phone: ${m.phone || '-'} | Email: ${m.email || '-'}`
                    ).join('\n');

                    return {
                        content: [
                            {
                                type: "text",
                                text: `[API FAST FETCH] Found ${members.length} members (Showing first 50, Total: ${result.data.total})\n\n${textSummary}`
                            }
                        ]
                    };
                }
                this.logToFile("API Fetch failed or returned no data, falling back to UI.");
            } else {
                this.logToFile("No Auth Token found, falling back to UI.");
            }

            // 2. Fallback to UI Scrape
            return await this.handleListDiscovery(page, MEMBER_URL);

        } catch (error: any) {
            this.logToFile(`Error in handleListMembers: ${error.message}`);
            return await this.handleListDiscovery(page, MEMBER_URL); // Fallback
        }
    }

    private async handleListDiscovery(page: Page, url: string) {
        try {
            await page.goto(url);
            await page.waitForTimeout(3000); // Wait for content to load

            // Extract table info with interactive elements
            const discoveryData = await page.evaluate(() => {
                const results: any = { tables: [], buttons: [], links: [] };

                // 1. Try to find tables
                const tables = Array.from(document.querySelectorAll('table'));
                results.tables = tables.map(table => {
                    const headers = Array.from(table.querySelectorAll('th')).map(th => (th.textContent || "").trim());
                    const rows = Array.from(table.querySelectorAll('tr')).slice(1).map(tr => {
                        return Array.from(tr.querySelectorAll('td')).map(td => {
                            const text = (td.textContent || "").trim();
                            const btns = Array.from(td.querySelectorAll('button, a')).map(el => ({
                                text: (el.textContent || "").trim(),
                                tag: el.tagName.toLowerCase(),
                                className: el.className
                            }));
                            return { text, btns };
                        });
                    });
                    return { headers, rows };
                });

                // 2. Find all links
                const allLinks = Array.from(document.querySelectorAll('a'));
                results.links = allLinks.map(el => ({
                    text: (el.textContent || "").trim(),
                    href: el.getAttribute('href'),
                    className: el.className
                })).filter(l => l.text || l.href);

                // 4. Look for grid-based cards (common for members)
                const possibleCards = Array.from(document.querySelectorAll('div')).filter(div => {
                    const text = div.innerText.trim();
                    const hasRole = /สมาชิก|แอดมิน|เจ้าหน้าที่|รอการยืนยัน/.test(text);
                    // Targeted heuristic: smallish div with role text and at least one other piece of text (name)
                    return hasRole && text.length < 300 && div.children.length > 0 && text.split('\n').length >= 2;
                });

                results.cards = possibleCards.map(card => {
                    const lines = card.innerText.trim().split('\n').filter(l => l.trim());
                    return {
                        role: lines.find(l => /สมาชิก|แอดมิน|เจ้าหน้าที่|รอการยืนยัน/.test(l))?.trim(),
                        name: lines.find(l => !/สมาชิก|แอดมิน|เจ้าหน้าที่|รอการยืนยัน/.test(l))?.trim(),
                        fullText: card.innerText.trim().replace(/\n+/g, ' ')
                    };
                });

                // 5. Look for form inputs
                const allInputs = Array.from(document.querySelectorAll('input, select, textarea'));
                results.inputs = allInputs.map(el => {
                    const htmlEl = el as any;
                    return {
                        tag: el.tagName.toLowerCase(),
                        type: el.getAttribute('type') || '',
                        name: el.getAttribute('name') || '',
                        id: el.id,
                        placeholder: el.getAttribute('placeholder') || '',
                        label: htmlEl.labels && htmlEl.labels.length > 0 ? htmlEl.labels[0].innerText.trim() : ''
                    };
                });

                return results;
            });

            const pageText = await page.innerText('body');
            const summary = pageText.substring(0, 1000) + "...";

            return {
                content: [
                    {
                        type: "text",
                        text: `Detailed Discovery for ${url}:\n\n` +
                            `Discovery Data:\n${JSON.stringify(discoveryData, null, 2)}\n\n` +
                            `Page Text Summary:\n${summary}`,
                    },
                ],
            };
        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async handleApproveStudent(page: Page, studentName: string) {
        try {
            await page.goto(MEMBER_URL);
            await page.waitForTimeout(3000);

            const isDryRun = process.env.DRY_RUN !== "false";

            const result = await page.evaluate(({ name, dryRun }) => {
                // 1. Try searching in rows first (Standard Table)
                const rows = Array.from(document.querySelectorAll('tr'));
                for (const row of rows) {
                    if (row.textContent?.includes(name)) {
                        const btns = Array.from(row.querySelectorAll('button, a')) as HTMLElement[];
                        const approveBtn = btns.find(b =>
                            /อนุมัติ|ยืนยัน|Confirm|Approve/.test(b.textContent || "")
                        );
                        if (approveBtn) {
                            if (!dryRun) approveBtn.click();
                            return { found: true, clicked: !dryRun, method: 'table-row' };
                        }
                    }
                }

                // 2. Try searching in general containers (Div/Span based list)
                const elements = Array.from(document.querySelectorAll('div, span, p, li'));
                const targetElement = elements.find(el =>
                    el.textContent === name || el.textContent?.trim() === name || el.textContent?.includes(name)
                );

                if (targetElement) {
                    let container: HTMLElement | null = targetElement instanceof HTMLElement ? targetElement : targetElement.parentElement;
                    for (let i = 0; i < 5 && container; i++) {
                        const btns = Array.from(container.querySelectorAll('button, a')) as HTMLElement[];
                        const approveBtn = btns.find(b =>
                            /อนุมัติ|ยืนยัน|Confirm|Approve/.test(b.textContent || "")
                        );
                        if (approveBtn) {
                            if (!dryRun) approveBtn.click();
                            return { found: true, clicked: !dryRun, method: 'container-search' };
                        }
                        container = container.parentElement;
                    }
                }

                return { found: false, clicked: false };
            }, { name: studentName, dryRun: isDryRun });

            let message = "";
            if (result.found) {
                message = result.clicked
                    ? `Successfully approved ${studentName} (via ${result.method})`
                    : `DRY RUN: Found approval button for ${studentName} (via ${result.method}), but DID NOT click it as requested.`;
            } else {
                message = `Could not find an approval button for ${studentName} on ${MEMBER_URL}. The page might be using a complex layout or different keywords.`;
            }

            return { content: [{ type: "text", text: message }] };
        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async handleInviteMember(page: Page, keyword: string) {
        try {
            await this.ensurePage(page, MEMBER_URL);

            this.logToFile(`Inviting member with keyword: ${keyword}`);

            // Click Invite Button
            await page.getByText('เชิญสมาชิกเข้าสาขา').first().click();
            await page.waitForTimeout(2000);

            // Fill Search Input (Found as index 0 in inspection)
            const searchInput = page.locator('.swal2-popup input[type="search"], .ant-modal-content input[type="search"]').first();
            await searchInput.fill(keyword);

            // Wait for results or simulating "Enter"
            await page.keyboard.press('Enter');
            await page.waitForTimeout(2000);

            // Capture result for confirmation
            const screenshot = await this.handleCaptureScreenshot(page, undefined);
            return {
                content: [
                    { type: "text", text: `Invitation search performed for '${keyword}'. Please check screenshot for results.` },
                    ...screenshot.content
                ]
            };

        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error inviting member: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async handleAddMember(page: Page, args: { firstName: string, lastName: string, phone: string, gender?: string }) {
        try {
            await this.ensurePage(page, MEMBER_URL);

            this.logToFile(`Adding member: ${args.firstName} ${args.lastName}`);

            // Click Add Button
            await page.getByText('เพิ่มสมาชิกเข้าสาขา').first().click();
            await page.waitForTimeout(2000);

            // Strategy: Fill by Index based on "Best Guess" and inspection
            // Inspection showed 3 text inputs at start: 0, 1, 2.
            // Likely: Name (0), Surname (1), Phone/ID (2).
            const inputs = page.locator('.swal2-popup input[type="text"], .ant-modal-content input[type="text"]');

            if (await inputs.count() >= 3) {
                await inputs.nth(0).fill(args.firstName);
                await inputs.nth(1).fill(args.lastName);
                await inputs.nth(2).fill(args.phone);
            } else {
                throw new Error(`Expected at least 3 text inputs, found ${await inputs.count()}`);
            }

            // Gender (Radios) - optional
            if (args.gender) {
                const map = { 'male': 'ชาย', 'female': 'หญิง', 'none': 'ไม่ระบุ' };
                const labelText = map[args.gender as keyof typeof map];
                if (labelText) {
                    await page.getByLabel(labelText).check();
                }
            }

            // NOTE: Not submitting yet. Just filling for verification.
            // await page.getByText('บันทึก', { exact: true }).click(); 

            const screenshot = await this.handleCaptureScreenshot(page, undefined);
            return {
                content: [
                    { type: "text", text: `Form filled for ${args.firstName} ${args.lastName}. Verify via screenshot.` },
                    ...screenshot.content
                ]
            };

        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error adding member: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async ensurePage(page: Page, url: string) {
        if (page.url() !== url) {
            await page.goto(url);
            await page.waitForTimeout(3000);
        }
    }

    private async handleEditBranch(page: Page, args: any) {
        try {
            const EDIT_URL = "https://samathi101.com/branch/9/edit";
            await this.ensurePage(page, EDIT_URL);
            this.logToFile("Editing Branch Details...");

            // 1. Files
            if (args.coverImagePath && fs.existsSync(args.coverImagePath)) {
                await page.setInputFiles('input#cover', args.coverImagePath);
            }
            if (args.logoPath && fs.existsSync(args.logoPath)) {
                await page.setInputFiles('input#avatar', args.logoPath);
            }

            // 2. Text Fields
            const mapping: Record<string, string> = {
                branchName: 'ชื่อสาขา ：',
                address: 'ที่อยู่ ：',
                province: 'จังหวัด ：',
                district: 'เขต/อำเภอ ：',
                subDistrict: 'แขวง/ตำบล ：',
                zipCode: 'รหัสไปรษณีย์ ：',
                foundingDate: 'วันที่ก่อตั้ง ：',
                openingHours: 'วันและเวลาทำการสาขา ：',
                contactName: 'ชื่อผู้ติดต่อ ：',
                contactPhone: 'เบอร์โทรผู้ติดต่อ ：',
                latitude: 'ละติจูด ：',
                longitude: 'ลองจิจูด ：'
            };

            for (const [key, label] of Object.entries(mapping)) {
                if (args[key]) {
                    try {
                        const input = page.getByLabel(label).first();
                        await input.fill(args[key]);
                    } catch (e) {
                        this.logToFile(`Failed to fill ${label}: ${e}`);
                    }
                }
            }

            // 3. Rich Text (Details)
            if (args.details) {
                try {
                    // Similar logic to add_course
                    const richText = page.locator('div[role="textbox"], .tox-edit-area__iframe');
                    if (await richText.first().isVisible()) {
                        if (await page.locator('div[role="textbox"]').isVisible()) {
                            await page.locator('div[role="textbox"]').fill(args.details);
                        } else if (await page.locator('.tox-edit-area__iframe').isVisible()) {
                            const frame = page.frameLocator('.tox-edit-area__iframe');
                            await frame.locator('body').fill(args.details);
                        }
                    }
                } catch (e) { this.logToFile("Rich text edit failed"); }
            }

            // Verification Screenshot
            const screenshot = await this.handleCaptureScreenshot(page, EDIT_URL);
            return {
                content: [
                    { type: "text", text: "Branch details form populated. Verify via screenshot." },
                    ...screenshot.content
                ]
            };

        } catch (error: any) {
            return {
                content: [{ type: "text", text: `Error editing branch: ${error.message}` }],
                isError: true,
            };
        }
    }

    private async handleAddCourse(page: Page, args: any) {
        try {
            await page.goto("https://samathi101.com/branch/9/course/add");
            await page.waitForTimeout(5000); // Wait for scripts/rich text editor

            const isDryRun = process.env.DRY_RUN !== "false";

            // 1. Cover Image (Optional)
            if (args.coverImagePath && fs.existsSync(args.coverImagePath)) {
                try {
                    await page.setInputFiles('input[type="file"]', args.coverImagePath);
                } catch (e: any) {
                    this.logToFile("Cover image upload failed: " + e.message);
                }
            }

            // 1.5 Dismiss Cookie Banner if present
            try {
                const cookieBtn = page.getByRole('button', { name: 'ยอมรับ' });
                if (await cookieBtn.isVisible()) {
                    await cookieBtn.click();
                }
            } catch (e) { }

            const fillFormStore = async (labelText: string | RegExp, value: string) => {
                const container = page.locator('.form-control', { hasText: labelText });
                await container.locator('input').fill(value);
            };

            // 2. Course Name
            await fillFormStore(/ชื่ออบรม/, args.name);

            // 3. Details (Rich Text)
            try {
                // CKEditor 5
                const ckEditable = page.locator('.ck-editor__editable');
                if (await ckEditable.isVisible()) {
                    await ckEditable.fill(args.details);
                } else {
                    const richText = page.locator('div[role="textbox"], .tox-edit-area__iframe');
                    if (await richText.first().isVisible()) {
                        if (await page.locator('div[role="textbox"]').isVisible()) {
                            await page.locator('div[role="textbox"]').fill(args.details);
                        } else if (await page.locator('.tox-edit-area__iframe').isVisible()) {
                            const frame = page.frameLocator('.tox-edit-area__iframe');
                            await frame.locator('body').fill(args.details);
                        }
                    } else {
                        // Fallback to generic textarea search
                        const textareas = await page.locator('textarea').all();
                        if (textareas.length > 0) {
                            await textareas[0].fill(args.details);
                        }
                    }
                }
            } catch (e: any) {
                this.logToFile("Rich text filling failed: " + e.message);
            }

            // 4. Other fields
            await fillFormStore(/ผู้จัดคอร์สอบรม/, args.organizer);
            await fillFormStore(/จำนวนผู้เข้าร่วมสูงสุด/, String(args.maxParticipants));

            // 5. Dates
            try {
                await fillFormStore(/วันที่จัดคอรส์อบรม/, args.startDate || "");
                await fillFormStore(/วันที่สิ้นสุดคอรส์อบรม/, args.endDate || "");
            } catch (e: any) {
                this.logToFile("Date filling failed: " + e.message);
            }

            // 6. Contact and Location
            await fillFormStore(/เบอร์โทรศัพท์ผู้จัดอบรม/, args.phone);
            await fillFormStore(/สถานที่จัดคอร์สอบรม/, args.location);

            if (args.latitude) {
                await fillFormStore(/ละติจูด/, String(args.latitude));
            }
            if (args.longitude) {
                await fillFormStore(/ลองจิจูด/, String(args.longitude));
            }

            // 7. Submit
            if (!isDryRun) {
                await page.getByRole('button', { name: 'บันทึก' }).click();
                await page.waitForTimeout(3000); // Wait for submission
            }

            // Screenshot for verification
            const screenshotPath = path.join(USER_DATA_DIR, `add-course-preview-${Date.now()}.png`);
            await page.screenshot({ path: screenshotPath, fullPage: true });

            if (!isDryRun) {
                // Clicking the submit button again just to be sure if the first one didn't trigger navigation
                // But generally one click is enough. I'll stick to the one above.
                return {
                    content: [{ type: "text", text: `Successfully attempted to add course: ${args.name}. Preview: ${screenshotPath}` }],
                };
            } else {
                return {
                    content: [{ type: "text", text: `DRY RUN: Form filled for course ${args.name}. Screenshot: ${screenshotPath}` }],
                };
            }
        } catch (error: any) {
            const failPath = path.join(USER_DATA_DIR, `add-course-fail-${Date.now()}.png`);
            await page.screenshot({ path: failPath, fullPage: true }).catch(() => { });
            this.logToFile(`Course Add Failed: ${error.message}. Screenshot: ${failPath}`);
            return {
                content: [{ type: "text", text: `Error adding course: ${error.message}. Failure screenshot: ${failPath}` }],
                isError: true,
            };
        }
    }

    private async fileExists(p: string): Promise<boolean> {
        try {
            const fs = await import("fs/promises");
            await fs.access(p);
            return true;
        } catch {
            return false;
        }
    }

    private logToFile(message: string) {
        logToFile(message);
    }

    async run() {
        const isLoginMode = process.argv.includes("--login");
        const exploreIndex = process.argv.indexOf("--explore");

        if (isLoginMode) {
            console.error("Login mode: Opening browser for manual login...");
            try {
                const page = await this.getBrowserPage();
                await page.goto(LOGIN_URL);
                console.error("Successfully navigated to:", LOGIN_URL);
                console.error("Your session will be saved in:", USER_DATA_DIR);

                // Backup: Try to save if the browser is closed manually
                this.browserContext?.on('close', async () => {
                    console.error("Browser window closed. Checking if session needs saving...");
                    if (!fs.existsSync(this.storagePath)) {
                        try {
                            await this.browserContext?.storageState({ path: this.storagePath });
                            console.error("SUCCESS: Storage state saved on browser close.");
                        } catch (e) { }
                    }
                });

                console.error("\n============================================================");
                console.error("   STEP 1: LOGIN to Samathi101 in the opened browser.");
                console.error("   STEP 2: STAY on the page you want to save.");
                console.error("   STEP 3: PRESS [ENTER] HERE while browser is still OPEN.");
                console.error("============================================================\n");

                await new Promise((resolve) => {
                    process.stdin.once('data', async () => {
                        console.error("Saving storage state...");
                        try {
                            if (this.browserContext) {
                                await this.browserContext.storageState({ path: this.storagePath });
                                console.error("SUCCESS: Storage state saved to:", this.storagePath);
                            }
                        } catch (e: any) {
                            console.error("FAILED to save storage state:", e.message);
                        }
                        resolve(null);
                    });
                });

                console.error("Finalizing session...");
                await this.browserContext?.close();
                console.error("Done. You can now use the MCP tools.");
            } catch (error: any) {
                console.error("Error in login mode:", error.message);
                process.exit(1);
            }
            return;
        }

        if (process.argv.includes("--test-add")) {
            console.error("Test Add mode: Running add_course logic...");
            try {
                const page = await this.getBrowserPage();
                const result = await this.handleAddCourse(page, {
                    name: "Verifying Add Course Tool " + Date.now(),
                    details: "This is a test course content <b>with HTML</b> to verify the tool handles rich text and other fields correctly.",
                    organizer: "AI Verification Agent",
                    maxParticipants: 100,
                    startDate: "2026-04-01 09:00",
                    endDate: "2026-04-01 17:00",
                    phone: "0801234567",
                    location: "Samathi101 Digital Training Center",
                    latitude: 13.75,
                    longitude: 100.50
                });
                console.log(JSON.stringify(result, null, 2));
                await this.browserContext?.close();
            } catch (error: any) {
                console.error("Error in test-add mode:", error.message);
                process.exit(1);
            }
            return;
        }

        if (exploreIndex !== -1 && process.argv[exploreIndex + 1]) {
            const url = process.argv[exploreIndex + 1];
            console.error(`Explore mode: Analyzing ${url}...`);
            try {
                const page = await this.getBrowserPage();
                const result = await this.handleListDiscovery(page, url);
                console.log(JSON.stringify(result, null, 2));
                await this.browserContext?.close();
            } catch (error: any) {
                console.error("Error in explore mode:", error.message);
                process.exit(1);
            }
            return;
        }

        if (process.argv.includes("--test-list-members")) {
            console.error("Test List Members mode: Running handleListMembers...");
            try {
                const page = await this.getBrowserPage();
                const result = await this.handleListMembers(page);
                console.log(JSON.stringify(result, null, 2));
                await this.browserContext?.close();
            } catch (error: any) {
                console.error("Error in test-list-members mode:", error.message);
                process.exit(1);
            }
            return;
        }

        if (process.argv.includes("--test-member-tools")) {
            console.error("Test Member Tools mode...");
            try {
                const page = await this.getBrowserPage();

                // Test Add Member Fill
                console.error("Testing Add Member Fill...");
                await this.handleAddMember(page, {
                    firstName: "DEBUG_NAME",
                    lastName: "DEBUG_SURNAME",
                    phone: "0999999999",
                    gender: "male"
                });

                await this.browserContext?.close();
            } catch (error: any) {
                console.error("Error in test-member-tools mode:", error.message);
                process.exit(1);
            }
            return;
        }

        if (process.argv.includes("--test-edit-branch")) {
            console.error("Test Edit Branch mode...");
            try {
                const page = await this.getBrowserPage();
                await this.handleEditBranch(page, {
                    branchName: "DEBUG_BRANCH_NAME",
                    address: "123 Debug St",
                    contactName: "Debug User",
                    details: "Updated details via automation"
                });
                await this.browserContext?.close();
            } catch (error: any) {
                console.error("Error in test-edit-branch mode:", error.message);
                process.exit(1);
            }
            return;
        }

        // Default: Run as MCP server
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error("Samathi101 Approval MCP Server running on stdio");
    }
}

const server = new SamathiApprovalServer();
server.run().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
