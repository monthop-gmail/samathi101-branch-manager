# Samathi101 Branch Manager MCP Server

This is a Model Context Protocol (MCP) server designed to automate and manage branch operations on `samathi101.com`. It utilizes a **Hybrid Strategy** combining high-speed API calls for data retrieval and robust UI automation (Playwright) for complex form submissions.

## Features

### 👥 Member Management
- **List Members** (`list_members_v6`): Retrieves branch members instantly using internal API endpoints, with a UI fallback.
- **Invite Member** (`invite_member`): Automates the invitation process by searching for users.
- **Add Member** (`add_member`): Registers new members directly into the branch.
- **Pending Approvals** (`list_pending_students_v6`): Lists students waiting for course approval.
- **Approve Student** (`approve_student`): Approves a student for a course.

### 📚 Course Management
- **List Courses** (`list_courses`): Retrieving existing courses.
- **Add Course** (`add_course`): Automates course creation, including:
    - Rich Text Description (CKEditor support)
    - Image Uploads
    - Location & Map Coordinates
    - Schedule & Participant Limits

### 🏢 Branch Management
- **Edit Branch** (`edit_branch`): Updates branch information using automation:
    - Cover Image & Logo Uploads
    - Address & Contact Info
    - Google Map Coordinates (Lat/Long)
    - Rich Text Description

---

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+)
- Google Chrome (for Playwright authentication)

### 2. Installation
```bash
git clone https://github.com/monthop-gmail/samathi101-branch-manager.git
cd samathi101-branch-manager
npm install
npm run build
```

### 3. Authentication (Important)
Since the site requires Google Login, you must perform a one-time manual login to save the session state.

```bash
npm run login
```
A browser window will open. Login to `samathi101.com` using your credentials. Once logged in, press **Enter** in the terminal to save the session to `user_data/storage.json`.

---

## Usage (MCP Configuration)

Add this server to your MCP client configuration (e.g., `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "samathi101-manager": {
      "command": "node",
      "args": ["/absolute/path/to/samathi101-branch-manager/build/index.js"]
    }
  }
}
```

---

## Development & Testing

The server includes built-in CLI flags for testing individual tools without running the full MCP server.

### Available Flags:

- **Explore Page Structure**:
  ```bash
  node build/index.js --explore https://samathi101.com/branch/9/some/page
  ```

- **Test Add Course (Dry Run)**:
  ```bash
  node build/index.js --test-add
  ```

- **Test Member Tools (Dry Run)**:
  ```bash
  node build/index.js --test-member-tools
  ```

- **Test Edit Branch (Dry Run)**:
  ```bash
  node build/index.js --test-edit-branch
  ```

---

## Project Structure

- `src/index.ts`: Main MCP server logic and Playwright handlers.
- `user_data/`: Stores browser session (cookies/storage) for authentication.
- `scripts/`: Helper scripts for inspection and debugging.
- `logs/`: Execution logs and debugging artifacts.

## License
Private / Proprietary
