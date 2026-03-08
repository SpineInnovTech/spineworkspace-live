/**
 * Google Apps Script for IntegrateWise Contact Form
 *
 * SETUP INSTRUCTIONS:
 * 1. Open Google Sheets and create a new spreadsheet
 * 2. Name it "IntegrateWise Contact Form Responses"
 * 3. Add headers in Row 1: Timestamp, Name, Email, Company, Subject, Message, Source, Page URL
 *    (Optional extra columns for legacy: Phone, Consent)
 * 4. Go to Extensions > Apps Script
 * 5. Delete the default code and paste this entire file
 * 6. Replace SHEET_ID with your Google Sheet ID (from the Sheet URL)
 * 7. Click Save, then Deploy > New deployment > Web app
 * 8. Execute as: Me, Who has access: Anyone
 * 9. Copy the Web App URL and set it as CONTACT_FORM_SCRIPT_URL in the gateway (Doppler)
 *    and ensure ALLOWED_ORIGINS includes https://integratewise.ai and https://app.integratewise.ai
 */

// Sheet ID from: https://docs.google.com/spreadsheets/d/1-jyOys3eL04mF_ov9IVAi7yjuQkXT2yINqojgyTlw_k/edit
const SHEET_ID = '1-jyOys3eL04mF_ov9IVAi7yjuQkXT2yINqojgyTlw_k';
const SHEET_NAME = 'Sheet1'; // Change if your sheet tab has a different name (gid=1096899291)

// Handle GET requests (for testing/debugging when accessing URL directly)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'success',
      message: 'IntegrateWise Contact Form Handler is running',
      method: 'GET',
      timestamp: new Date().toISOString(),
      note: 'This endpoint accepts POST requests from the contact form'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Handle POST requests (form submissions)
// Supports both landing form (name, email, company, subject, message) and legacy (phone, consent)
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    
    // Row: Timestamp, Name, Email, Company, Subject, Message, Source, Page URL
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || '',
      data.email || '',
      data.company || '',
      data.subject || '',
      data.message || '',
      data.source || '',
      data.page || ''
    ]);
    
    // Optional: Send email notification
    // Uncomment the lines below to receive email notifications
    /*
    const subject = 'New Contact Form Submission - ' + data.company;
    const body = `
      New contact form submission:
      
      Name: ${data.name}
      Company: ${data.company}
      Email: ${data.email}
      Phone: ${data.phone}
      Source: ${data.source}
      Message: ${data.message}
      Consent: ${data.consent ? 'Yes' : 'No'}
      Page: ${data.page}
      Timestamp: ${data.timestamp}
    `;
    MailApp.sendEmail('connect@integratewise.co', subject, body);
    */
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({success: true}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Log error and return error response
    Logger.log('Error: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({success: false, error: error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Test function (optional - for testing the script)
function test() {
  const testData = {
    timestamp: new Date().toISOString(),
    name: 'Test User',
    email: 'test@example.com',
    company: 'Test Company',
    subject: 'Test subject',
    message: 'This is a test message',
    source: 'landing',
    page: 'https://integratewise.ai/contact'
  };
  
  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };
  
  doPost(mockEvent);
}


