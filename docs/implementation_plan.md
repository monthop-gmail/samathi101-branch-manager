# Samathi101 MCP Server - Course Management Plan

I have successfully improved the member list extraction and added a debugging tool (`--explore`). The next goal is to implement a tool for adding courses.

## Proposed Changes

### 1. Grid Extraction (Completed)
- Updated `handleListDiscovery` in `index.ts` to support grid-based member layouts.

### 2. Generic Exploration Tool (Completed)
- Added `explore_page` tool and `--explore` CLI flag to analyze page structures (forms, buttons, etc.).

### 3. Course Addition (Planned)
- Implement `add_course` tool to automate course creation.
- **Fields identified:**
    - `name` (ชื่ออบรม)
    - `details` (รายละเอียด) - Rich Text
    - `organizer` (ผู้จัดคอร์สอบรม)
    - `maxParticipants` (จำนวนผู้เข้าร่วมสูงสุด)
    - `startDate` (วันที่จัดคอรส์อบรม)
    - `endDate` (วันที่สิ้นสุดคอรส์อบรม)
    - `phone` (เบอร์โทรศัพท์ผู้จัดอบรม)
    - `location` (สถานที่จัดคอร์สอบรม)
    - `latitude` / `longitude` (ละติจูด/ลองจิจูด)
- The tool will:
    - Navigate to `https://samathi101.com/branch/9/course/add`.
    - Use text-based locators to fill out fields.
    - Handle the rich text editor for "Details".
    - Submit the form by clicking "บันทึก" (Save).

> [!IMPORTANT]
> **Authentication Required**: All tools require a valid session. We are currently waiting for `user_data/storage.json` to be created via `npm run login`.

### 4. API-First Hybrid Strategy (Confirmed)
- **Members**: Switch `list_members_v6` to use the internal API (`/branch/{id}/member/front`) for instant results.
    - Requires identifying the internal Branch ID (e.g., 9 -> 660).
    - Requires extracting the Auth Token from local storage.
- **Courses/Students**: Continue using UI-based automation (Playwright) as API endpoints are obscured (404s in probing).
- **Implementation Steps**:
    1.  Create `getAuthToken()` helper in `index.ts`.
    2.  Create `getInternalBranchId()` helper.
    3.  Refactor `handleListMembers` to try API first, fallback to UI.

### 5. Member Management Tools (New Request)
- **Goal**: Support "Invite Member" (เชิญสมาชิก) and "Add Member" (เพิ่มสมาชิก) actions.
- **Findings**:
    - **Invite**: Opens a modal with a single `input[type="search"]`.
    - **Add**: Opens a modal with 3 text inputs (likely Name, Surname, Phone/ID), 1 Date, 3 Radios (Gender), and 3 Selects.
    - **Ambiguity**: Labels for text inputs are not programmatic.
- **Implementation Strategy**:
    - `invite_member(keyword)`: Target `input[type="search"]`.
    - `add_member(firstName, lastName, phone, ...)`: Target inputs by index (0, 1, 2) and verify via screenshot.
    - **Dry Run**: Add `--test-member-tools` to fill inputs with debug text and capture a screenshot for user confirmation.

### 6. Branch Edit Tool (New Request)
- **Goal**: Allow editing of branch details (`https://samathi101.com/branch/9/edit`).
- **Fields Identified**:
    - Images: Cover (`cover`), Logo (`avatar`).
    - Text: Name, Address, Province, District, Sub-district, Zip, Founding Date (`date`), Opening Hours, Contact Name, Contact Phone.
    - Rich Text: Branch Details.
    - Location: Lat, Long.
- **Implementation**:
    - `edit_branch(args)`: Supports partial updates (optional fields).
    - Reuse rich text logic from `add_course`.
    - Use `getByLabel` for standard inputs.

## Verification Plan

### Automated Verification
- Run custom discovery scripts to capture network logs and verify API response formats.
- [x] Run `node build/index.js --explore https://samathi101.com/branch/9/course/add` once authenticated to confirm the form is visible.

### Manual Verification
- Test tools using local API calls (via `page.evaluate` or `fetch`) and compare speed/reliability with UI automation.
- Test the `add_course` tool with sample data and verify the course appears in the list.
