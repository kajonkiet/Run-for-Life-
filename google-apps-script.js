/**
 * Run for Life 2026 - Donation Form Google Apps Script Backend
 * 
 * Instructions:
 * 1. Create a new Google Sheet.
 * 2. Click on "Extensions" -> "Apps Script".
 * 3. Delete any code in the editor and paste this code.
 * 4. Click "Save" (disk icon).
 * 5. Click "Deploy" -> "New deployment".
 * 6. Select type "Web app".
 * 7. Set "Execute as" to "Me (your-email@gmail.com)".
 * 8. Set "Who has access" to "Anyone".
 * 9. Click "Deploy".
 * 10. Copy the Web App URL and paste it into the website config.
 */

function doPost(e) {
  try {
    // Enable CORS
    var headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    var data;
    
    // Parse incoming data (handles both JSON string and form parameters)
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseError) {
        // Fallback if not valid JSON
        data = e.parameter;
      }
    } else {
      data = e.parameter;
    }

    var firstName = data.firstName || "";
    var lastName = data.lastName || "";
    var phone = data.phone || "";
    var amount = data.amount || "";
    var transferTime = data.transferTime || "";
    var slipBase64 = data.slipBase64 || "";
    var slipName = data.slipName || "slip.jpg";
    var slipType = data.slipType || "image/jpeg";

    if (!firstName || !lastName || !phone || !amount) {
      return respond({ status: "error", message: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน" }, headers);
    }

    // 1. Get or create target sheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Setup headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "วันเวลาที่บันทึก (Timestamp)", 
        "ชื่อ (First Name)", 
        "นามสกุล (Last Name)", 
        "เบอร์โทรศัพท์ (Phone)", 
        "จำนวนเงินบริจาค (Amount)", 
        "วันเวลาที่โอนเงิน (Transfer Time)", 
        "ลิงก์สลิปหลักฐาน (Slip Image Link)"
      ]);
      // Format header row
      sheet.getRange(1, 1, 1, 7)
        .setFontWeight("bold")
        .setBackground("#1b5e20")
        .setFontColor("#ffffff")
        .setHorizontalAlignment("center");
    }

    // 2. Upload slip image to Google Drive if present
    var fileUrl = "";
    if (slipBase64) {
      // Create folder if it doesn't exist
      var folderName = "Run For Life 2026 - Slips";
      var folders = DriveApp.getFoldersByName(folderName);
      var folder;
      if (folders.hasNext()) {
        folder = folders.next();
      } else {
        folder = DriveApp.createFolder(folderName);
      }

      // Convert Base64 back to binary blob
      var imageBlob = Utilities.newBlob(
        Utilities.base64Decode(slipBase64.split(",")[1] || slipBase64), 
        slipType, 
        firstName + "_" + lastName + "_" + Date.now() + "_" + slipName
      );

      // Save file to folder
      var file = folder.createFile(imageBlob);
      // Allow anyone with link to view the slip image
      file.setSharing(DriveApp.AccessPermission.VIEW, DriveApp.AccessScope.ANYONE);
      fileUrl = file.getUrl();
    }

    // 3. Append data to spreadsheet
    var timestamp = new Date();
    sheet.appendRow([
      timestamp,
      firstName,
      lastName,
      "'" + phone, // Prefix with apostrophe to treat phone number as text in sheet
      parseFloat(amount),
      transferTime,
      fileUrl
    ]);

    return respond({ status: "success", message: "บันทึกข้อมูลเรียบร้อยแล้ว ขอบคุณที่ร่วมบริจาคค่ะ" }, headers);

  } catch (error) {
    return respond({ status: "error", message: error.toString() }, headers);
  }
}

function respond(responseObject, headers) {
  var output = ContentService.createTextOutput(JSON.stringify(responseObject));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

// Handle OPTIONS preflight request for CORS
function doOptions(e) {
  var output = ContentService.createTextOutput("");
  output.setMimeType(ContentService.MimeType.TEXT);
  return output;
}
