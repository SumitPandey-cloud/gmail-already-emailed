# MailIntel AI

A Chrome extension that warns you inside Gmail when you have already emailed a recipient.

Your Gmail **Sent history** is the only thing that triggers a warning. No server or database is needed.

> **Status:** early version (0.1.0). The history logic has automated tests. Gmail page detection depends on Gmail's layout and may need updates.

## Features
- Checks To, CC and BCC automatically
- Warns about each previously contacted recipient separately
- Shows the number of emails, latest date and subject
- **View history** links to earlier conversations
- Read-only: it cannot send, change or delete email

## Requirements
- Google Chrome
- A Gmail or Google Workspace account
- [Git](https://git-scm.com/) to download the code
- [Node.js 20+](https://nodejs.org/) (only for tests and packaging)

## Setup

### Step 1: Download the code
```powershell
git clone https://github.com/SumitPandey-cloud/MailIntel-AI.git
cd MailIntel-AI
```

### Step 2: Load the extension
1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.
4. Copy the **ID** shown on the MailIntel AI card.

### Step 3: Enable the Gmail API
1. Open [Google Cloud Console](https://console.cloud.google.com) and create a project.
2. Make sure the project is selected.
3. Search for **Gmail API** and click **Enable**.

### Step 4: Set up the consent screen
1. Open **Google Auth Platform** and click **Get started**.
2. Enter the app name and your email.
3. Choose an audience:
   - **Internal**: Google Workspace, for people in your organisation only.
   - **External**: personal Gmail. Add your address under **Audience > Test users**.

### Step 5: Create the OAuth client
1. Open **Clients > Create client**.
2. Choose **Chrome Extension**.
3. Paste the extension ID into **Item ID**.
4. Click **Create** and copy the client ID.

### Step 6: Add your client ID
```powershell
$id = (Read-Host "Paste client ID").Trim()
$m = "extension\manifest.json"
(Get-Content $m -Raw).Replace('YOUR_CLIENT_ID.apps.googleusercontent.com', $id) | Set-Content $m
```
Do not commit your edited `manifest.json`.

### Step 7: Connect Gmail
1. Click the reload arrow on the extension card.
2. Click the MailIntel AI toolbar icon, then **Connect Gmail**.
3. Sign in and click **Allow**.
4. Refresh your Gmail tab.

## Usage
Click **Compose**, add a recipient and press **Enter**. A warning appears only if you have emailed that address before. Sending is never blocked. Turn alerts on or off from the toolbar popup.

## Test and package
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```
The package script runs the tests and creates `mailintel-extension.zip`, including whatever client ID is in your manifest.

## Troubleshooting
| Problem | Fix |
|---|---|
| "OAuth2 not granted or revoked" | Open the popup and click **Connect Gmail**, then refresh Gmail. |
| Access blocked at sign-in | Add yourself as a test user, or ask your Workspace admin to approve the app. |
| Account does not match this Gmail tab | Use the Chrome profile signed in to that Gmail account. |
| No warning for a known contact | Refresh Gmail and check that alerts are enabled and the popup shows **Connected**. |
| "Reload this Gmail tab" | Refresh Gmail after reloading the extension. |

## Privacy
The extension requests `gmail.readonly` and fetches only message headers, such as recipients, subject and date. It does not store or log them, or send them to any server other than Google's. Chrome manages the sign-in token.

## Limitations
- One Gmail account per Chrome profile.
- Some dotted or plus variants of an address may be missed.
- Public distribution requires Google's verification for `gmail.readonly`.

## Project structure
```
extension/   manifest, background, Gmail logic, compose alert, popup
tests/       automated tests
scripts/     test and package scripts
```

## Roadmap
- CSV and Google Sheets connectors
- Fuller settings page

## Contributing
Open an issue or pull request. Run the tests first, and never include credentials or real email data.

## License
MIT. See [LICENSE](LICENSE).

