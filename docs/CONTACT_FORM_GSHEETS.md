# Contact Form → Google Sheets

The landing contact form (`integratewise.ai/contact`) can send submissions to a Google Sheet via the gateway and a Google Apps Script Web App.

## Flow

1. User submits the form on **integratewise.ai/contact**.
2. Landing page sends `POST` to **Gateway** `https://gateway.integratewise.ai/api/v1/public/contact` (no auth).
3. Gateway forwards the body to **Google Apps Script** (URL in `CONTACT_FORM_SCRIPT_URL`).
4. Apps Script appends a row to your Google Sheet.

## Google Sheet setup

1. Create a new Google Sheet (e.g. "IntegrateWise Contact Form Responses").
2. In **Row 1** add headers:
   - `Timestamp` | `Name` | `Email` | `Company` | `Subject` | `Message` | `Source` | `Page URL`
3. Note the **Sheet ID** from the URL: `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`.

## Google Apps Script setup

1. In the Sheet: **Extensions → Apps Script**.
2. Paste the contents of `packages/website/google-apps-script.gs`.
3. Set `SHEET_ID` to your Sheet ID and `SHEET_NAME` to the tab name (e.g. `Sheet1`).
4. **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the **Web App URL** (e.g. `https://script.google.com/macros/s/.../exec`).

**Production Web App URL** (IntegrateWise contact form handler):

```
https://script.google.com/macros/s/AKfycbyc8AuOFDbcbsio9VOsgGvbqI3MzlQjbzc3UWTtwAy5rSsxUR0RmZvuF1XICTLdLa7i/exec
```

Set this as the Gateway secret `CONTACT_FORM_SCRIPT_URL` so landing submissions are forwarded to your Sheet.

## Environment variables

**Gateway (Doppler / Wrangler secrets):**

- `CONTACT_FORM_SCRIPT_URL` = the Web App URL from step 5 above.
- `ALLOWED_ORIGINS` = include `https://integratewise.ai` (and `https://app.integratewise.ai` if needed).

**Landing (GitHub Actions / build):**

- `VITE_CONTACT_API_URL` = Gateway URL, e.g. `https://gateway.integratewise.ai`.

If `VITE_CONTACT_API_URL` is not set, the contact form still works locally but only simulates success (no data is sent).

## Payload (from landing)

The landing form sends JSON like:

```json
{
  "name": "Jane Doe",
  "email": "jane@company.com",
  "company": "Acme Inc",
  "subject": "Partnership inquiry",
  "message": "We would like to...",
  "source": "landing",
  "page": "https://integratewise.ai/contact",
  "timestamp": "2026-03-08T12:00:00.000Z"
}
```

The Apps Script writes one row per submission in the order: Timestamp, Name, Email, Company, Subject, Message, Source, Page URL.
