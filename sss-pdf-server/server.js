// server.js
const express = require('express');
const multer = require('multer');
const {PDFDocument, rgb, StandardFonts} = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Configure multer for handling form data
const upload = multer();

function drawText(page, text, x, y, size = 12, font = null) {
    const pageHeight = page.getHeight() - 10;
    if (text && text.trim() !== '') {
        page.drawText(text.toUpperCase(), {
            x: x,
            y: pageHeight - y,
            size: size,
            font: font || page.doc.embedStandardFont('Helvetica'),
            color: rgb(0, 0, 0)

        });
    }
}

function drawTextWithSpacing(page, text, x, yFromTop, spacing = 0, options = {}) {
    const pageHeight = page.getHeight() - 10;
    let cursorX = x;

    const font = options.font || page.doc.embedStandardFont('Helvetica');
    const size = options.size || 12;
    const color = options.color || rgb(0, 0, 0);

    for (let char of text) {
        page.drawText(char.toUpperCase(), {
            x: cursorX,
            y: pageHeight - yFromTop,
            size,
            font,
            color,
        });

        // advance cursor by character width + spacing
        cursorX += font.widthOfTextAtSize(char, size) + spacing;
    }
    return cursorX;
}


// Test route to serve the PDF template
app.get('/test', (req, res) => {
    const filePath = path.join(__dirname, 'form', 'sss', 'E4-Member-Data-Change-Request.pdf');

    if (fs.existsSync(filePath)) {
        res.json({
            dirname: __dirname,
            filePath: filePath,
            message: 'File found'
        });
    } else {
        res.status(404).json({
            dirname: __dirname,
            message: 'File not found'
        });
    }
});

const formData = {
    "ss_number": "0000000000",
    "tin": "tin",
    "lastname": "lastname",
    "firstname": "firstname",
    "middlename": "middlename",
    "suffix": "suffix",
    "dob": "2025-09-21",
    "addr_unit": "addr_unit",
    "addr_house": "addr_house",
    "addr_street": "addr_street",
    "addr_subdivision": "addr_subdivision",
    "addr_barangay": "addr_barangay",
    "addr_city": "addr_city",
    "addr_province": "addr_province",
    "addr_zip": "90210",
    "tel": "1234567890",
    "mobile": "mobile",
    "email": "example@example.com",
    "foreign_address": "foreign_address",
    "foreign_country": "foreign_country",
    "foreign_zip": "90210",
    "data_change": {
        "change_membership_type": {
            "membership_from": "Employed",
            "membership_to": "Self-Employed",
            "profession": "profession",
            "year_started": "1",
            "monthly_earnings": "0",
            "spouse_sss": "spouse_sss",
            "spouse_income": "1"
        },
        "change_name": {
            "name_change_lastname_from": "lastname_from",
            "name_change_lastname_to": "lastname_to",
            "name_change_firstname_from": "firstname_from",
            "name_change_firstname_to": "firstname_to",
            "name_change_middlename_from": "middlename_from",
            "name_change_middlename_to": "middlename_to",
            "name_change_suffix_from": "suffix_from",
            "name_change_suffix_to": "suffix_to",
            "name_change_simple_from": "simple_from",
            "name_change_simple_to": "simple_to",
            "name_change_remarriage_from": "remarriage_from",
            "name_change_remarriage_to": "remarriage_to"
        },
        "change_dob": {
            "corrected_dob": "2025-09-21"
        },
        "change_sex": {
            "sex_from": "Male",
            "sex_to": "Male"
        },
        "change_civil_status": {
            "civil_status": "Single to Married",
            "civil_status_female_from": "civil_status_female_from",
            "civil_status_female_to": "civil_status_female_to"
        },
        "change_contact_info": {
            "address": true,
            "telephone": true,
            "email": true,
            "mobile": true
        },
        "change_bank": {
            "bank_info_benefit_sickness_bank": "bank_info_benefit_sickness_bank",
            "bank_info_benefit_sickness_branch": "bank_info_benefit_sickness_branch",
            "bank_info_benefit_sickness_account": "bank_info_benefit_sickness_account_number",
            "bank_info_loans_bank": "bank_info_loans_bank",
            "bank_info_loans_branch": "bank_info_loans_branch",
            "bank_info_loans_account": "bank_info_loans_account_number",
            "bank_info_peso_bank": "bank_info_peso_bank",
            "bank_info_peso_branch": "bank_info_peso_branch",
            "bank_info_peso_account": "bank_info_peso_account_number"
        },
        "change_record_status": {
            "record_status_docs": "record_status_docs"
        },
        "change_beneficiary": {
            "beneficiary_0_last": "benef1_last",
            "beneficiary_0_first": "benef1_first",
            "beneficiary_0_middle": "benef1_middle",
            "beneficiary_0_suffix": "benef1_suffix",
            "beneficiary_0_dob": "2025-09-21",
            "beneficiary_0_relationship": "Spouse",
            "beneficiary_0_action": "New/Additional",
            "beneficiary_1_last": "benef2_last",
            "beneficiary_1_first": "benef2_first",
            "beneficiary_1_middle": "benef2_middle",
            "beneficiary_1_suffix": "benef2_suffix",
            "beneficiary_1_dob": "2025-09-21",
            "beneficiary_1_relationship": "Spouse",
            "beneficiary_1_action": "New/Additional",
            "beneficiary_2_last": "benef3_last",
            "beneficiary_2_first": "benef3_first",
            "beneficiary_2_middle": "benef3_middle",
            "beneficiary_2_suffix": "benef3_suffix",
            "beneficiary_2_dob": "2025-09-21",
            "beneficiary_2_relationship": "Spouse",
            "beneficiary_2_action": "New/Additional"
        }
    }
}

function drawSSNumber(page, ssNumber, x, yFromTop, options = {}) {

    const part1 = ssNumber.substring(0, 2);   // first 2 digits
    const part2 = ssNumber.substring(2, 9);   // next 7 digits
    const part3 = ssNumber.substring(9);      // last digit
    const gap = options.partSpace || 3;      // last digit
    const part1Space = options.part1Space || 5;      // last digit
    const part2Space = options.part2Space || 7.9;      // last digit
    const part3Space = options.part3Space || 0;      // last digit
    let cursorX = x;

    cursorX = drawTextWithSpacing(page, part1, cursorX, yFromTop, part1Space, options)
    cursorX += gap;
    cursorX = drawTextWithSpacing(page, part2, cursorX, yFromTop, part2Space, options)
    cursorX += part3Space;
    drawTextWithSpacing(page, part3, cursorX, yFromTop, part3Space, options)
}

// PDF generation endpoint
app.post('/generate-pdf', upload.none(), async (req, res) => {
    try {
        const formData = req.body;
        // Load your PDF template
        const templatePath = path.join(__dirname, 'form/sss/E4-Member-Data-Change-Request.pdf');

        // Check if template exists
        if (!fs.existsSync(templatePath)) {
            throw new Error('PDF template not found' + templatePath);
        }

        const templateBytes = fs.readFileSync(templatePath);
        const pdfDoc = await PDFDocument.load(templateBytes);

        pdfDoc.registerFontkit(fontkit);
        const fontPath = path.join(__dirname, 'fonts', 'DejaVuSans.ttf', 'DejaVuSans.ttf');
        const fontBytes = fs.readFileSync(fontPath);
        const font = await pdfDoc.embedFont(fontBytes);

        // Get the first page
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];

        let yFromTop = 140;
        drawSSNumber(firstPage, formData['ss_number'], 23, yFromTop);
        drawTextWithSpacing(firstPage, formData['tin'], 458, yFromTop, 8);

        const dob = new Date(formData['dob'])
        const month = String(dob.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const day = String(dob.getDate()).padStart(2, '0');
        const year = String(dob.getFullYear());

        drawTextWithSpacing(firstPage, month, 341.5, yFromTop, 7);
        drawTextWithSpacing(firstPage, day, 350 + 21, yFromTop, 8);
        drawTextWithSpacing(firstPage, year, 350 + 10 + 40, yFromTop, 8);

        yFromTop += 21;
        drawText(firstPage, formData['lastname'], 60, yFromTop);
        drawText(firstPage, formData['firstname'], 70 + 150, yFromTop);
        drawText(firstPage, formData['middlename'], 80 + 150 + 160, yFromTop);
        drawText(firstPage, formData['suffix'], 80 + 150 + 160 + 140, yFromTop);

        yFromTop += 24;
        drawText(firstPage, formData['addr_unit'], 80, yFromTop);
        drawText(firstPage, formData['addr_house'], 150 + 140, yFromTop);
        drawText(firstPage, formData['addr_street'], 150 + 160 + 130, yFromTop);

        yFromTop += 23;
        drawText(firstPage, formData['addr_subdivision'], 30, yFromTop);
        drawText(firstPage, formData['addr_barangay'], 30 + 130, yFromTop);
        drawText(firstPage, formData['addr_city'], 190 + 120, yFromTop);
        drawText(firstPage, formData['addr_province'], 150 + 160 + 110, yFromTop);
        drawTextWithSpacing(firstPage, formData['addr_zip'], 150 + 160 + 130 + 91.5, yFromTop, 8);

        yFromTop += 26;
        const tel_part1 = formData['tel'].substring(0, 3);
        const tel_part2 = formData['tel'].substring(3, 10);
        drawTextWithSpacing(firstPage, tel_part1, 22, yFromTop, 6);
        drawTextWithSpacing(firstPage, tel_part2, 22 + 41, yFromTop, 8);

        const mobile_part1 = formData['mobile'].substring(0, 4);
        const mobile_part2 = formData['mobile'].substring(4, 11);
        drawTextWithSpacing(firstPage, mobile_part1, 166, yFromTop, 7.8);
        drawTextWithSpacing(firstPage, mobile_part2, 165 + 60 - 1, yFromTop, 8);

        drawText(firstPage, formData['email'], 190 + 140, yFromTop);
        yFromTop += 23;
        drawText(firstPage, formData['foreign_address'], 25, yFromTop);
        drawText(firstPage, formData['foreign_country'], 164 + 250, yFromTop);
        drawText(firstPage, formData['foreign_zip'], 280 + 250, yFromTop);

        // Handle Data Change sections
        let currentY = yFromTop + 25; // Starting Y position for data change sections
        const leftMargin = 32;

        // Get all data change options that were selected
        const dataChanges = formData['data_change'];

        const changeHandlers = {
            change_membership_type: processMembershipChange,
            change_name: processNameChange,
            change_dob: processDOBChange,
            change_sex: processSexChange,
            change_civil_status: processCivilStatusChange,
            change_contact_info: processContactInfoChange,
            change_bank: processBankInfoChange,
            change_record_status: processRecordStatusChange,
            change_beneficiary: processBeneficiaryChange
        };

        for (const [changeKey, changeValue] of Object.entries(dataChanges)) {
            const handler = changeHandlers[changeKey];
            if (handler && changeValue && Object.keys(changeValue).length > 0) {
                handler(firstPage, font, changeValue, currentY, leftMargin);
            }
        }

        const third = pages[2];
        let thirdYFromTop = 40
        let thirdXFromTop = 0
        drawSSNumber(third, formData['ss_number'], 19, thirdYFromTop,
            {
                partSpace: 1.5,
                part1Space: 7,
                part2Space: 8,
                part3Space: 1,
                size: 12
            }
        );
        const formattedDate = printFormattedDate()
        thirdYFromTop+= 21
        let name = [
            formData['lastname'],
            formData['firstname'],
            formData['middlename'],
            formData['suffix']
        ].filter(Boolean).join(' ');
        drawText(third, name, thirdXFromTop + 20, thirdYFromTop,12)
        drawText(third, formattedDate, thirdXFromTop + 520, thirdYFromTop)


        // Save the PDF
        const pdfBytes = await pdfDoc.save();

        // Send the PDF as a downloadable file
        res.setHeader('Content-Type', 'application/pdf');
        // res.setHeader('Content-Disposition', 'attachment; filename="SSS_E4_Form.pdf"');
        res.setHeader('Content-Disposition', 'inline; filename="SSS_E4_Form.pdf"');
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).json({error: error.message});
    }
});

function processMembershipChange(page, font, body, y, x) {
    const from = body.membership_from || '';
    let to = body.membership_to || '';
    drawText(page, '✓', x, y, 20, font);

    y += 27.5
    x += 13

    let initY = y;

    const spacing = 13.6;
    switch (from) {
        case 'Employed':
            drawText(page, '✓', x, y, 20, font);
            break;
        case 'Voluntary':
            drawText(page, '✓', x, y + spacing, 20, font);
            break;
        case 'OFW':
            drawText(page, '✓', x, y + (spacing * 2), 20, font);
            break;
        case 'Non-Working Spouse':
            drawText(page, '✓', x, y + (spacing * 3), 20, font);
            break;
        case 'Prior Registrant':
            drawText(page, '✓', x, y + (spacing * 4), 20, font);
            break;
    }
    y = initY
    if (to === 'Self-Employed') {
        const profession = body.profession || '';
        const yearStarted = body.year_started || '';
        const monthlyEarnings = body.monthly_earnings || '';

        x += 149;
        drawText(page, '✓', x, y, 20, font);
        x += 92;
        y += 14;
        drawText(page, profession, x, y, 9, font);
        y += 14;
        drawText(page, yearStarted, x + 25, y, 9, font);
        y += 14;
        drawText(page, monthlyEarnings, x, y, 9, font);
    } else if (to === 'Non-Working Spouse') {
        const spouseSss = body.spouse_sss || '';
        const spouseIncome = body.spouse_income || '';

        x += 353;
        drawText(page, '✓', x, y, 20, font);
        x += 115;
        y += 14;
        drawText(page, spouseSss, x, y, 9, font);
        x += 15;
        y += 14;
        drawText(page, spouseIncome, x, y, 9, font);
    }
}

function processNameChange(page, font, body, y, x) {
    // Collect all name change fields
    const nameChanges = {};
    y += 137
    x -= 1

    drawText(page, '✓', x, y, 20, font);

    Object.keys(body).forEach(key => {
        if (key.startsWith('name_change_')) {
            const parts = key.split('_');
            const field = parts[2];
            const type = parts[3];

            if (!nameChanges[field]) {
                nameChanges[field] = {};
            }
            nameChanges[field][type] = body[key];
        }
    });
    drawText(page, '✓', x, y, 20, font);
    x += 16
    for (const [changeKey, changeValue] of Object.entries(nameChanges)) {
        switch (changeKey) {
            case 'lastname':
                drawText(page, '✓', x, y + 13, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 13, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 13, 9, font);
                break;
            case 'firstname':
                drawText(page, '✓', x, y + 27, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 27 + 2, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 27 + 2, 9, font);
                break;
            case 'middlename':
                drawText(page, '✓', x, y + 43, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 43 + 13, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 43 + 13, 9, font);
                break;
            case 'suffix':
                drawText(page, '✓', x, y + 70, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 70 + 9, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 70 + 9, 9, font);
                break;
            case 'simple':
                drawText(page, '✓', x, y + 93, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 93 + 17, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 93 + 17, 9, font);
                break;
            case 'remarriage':
                drawText(page, '✓', x, y + 124, 20, font);

                drawText(page, changeValue['from'], x + 200, y + 124 + 1, 9, font);
                drawText(page, changeValue['to'], x + 400, y + 124 + 1, 9, font);
                break;
        }
    }
}

function processDOBChange(page, font, body, y, x) {
    y += 277
    x -= 1
    drawText(page, '✓', x, y, 20, font);
    const dob = body.corrected_dob || '';
    if (dob) {
        x += 405
        const dob = new Date(formData['dob'])
        drawText(page, printFormattedDate(dob), x + 10, y, 9, font);
    }
}

function printFormattedDate(dob = null){

    if(!dob){
        dob = new Date();
    }
    const month = String(dob.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
    const day = String(dob.getDate()).padStart(2, '0');
    const year = String(dob.getFullYear());

    return `${month}-${day}-${year}`;
}

function processSexChange(page, font, body, y, x) {
    y += 293
    x -= 1
    drawText(page, '✓', x, y, 20, font);
    const from = body.sex_from || '';
    const to = body.sex_to || '';

    if (from && to) {
        x += 250
        drawText(page, from, x + 10, y, 9, font);
        x += 200
        drawText(page, to, x + 10, y, 9, font);
    }
}

function processCivilStatusChange(page, font, body, y, x) {
    y += 307
    x -= 1
    const status = body.civil_status || '';
    drawText(page, '✓', x, y, 20, font);
    if (status) {

        const femaleFrom = body.civil_status_female_from || '';
        const femaleTo = body.civil_status_female_to || ''
        drawText(page, femaleFrom, x + 190, y + 14, 9, font);
        drawText(page, femaleTo, x + 380, y + 14, 9, font);
        x += 16
        y += 33
        switch (status) {
            case 'Single to Married':
                drawText(page, '✓', x, y, 20, font);
                break;
            case 'Married to Legally Separated':
                drawText(page, '✓', x, y + 13, 20, font);
                break;
            case 'Married to Widowed':
                drawText(page, '✓', x, y + 13 + 16, 20, font);
                break;
            case 'Reversion from Married to Single':
                drawText(page, '✓', x, y + 13 + 16 + 15, 20, font);
                break;
        }
    }
}

function processContactInfoChange(page, font, body, y, x) {
    y += 402
    x -= 1
    drawText(page, '✓', x, y, 20, font);
    const contactTypes = ['address', 'telephone', 'email', 'mobile'];
    y += 11
    contactTypes.forEach(type => {
        if (body[type]) {
            switch (type) {
                case 'address':
                    drawText(page, '✓', x + 16, y, 20, font);
                    break;
                case 'telephone':
                    drawText(page, '✓', x + 16 + 118, y, 20, font);
                    break;
                case 'email':
                    drawText(page, '✓', x + 16 + 118 + 146, y, 20, font);
                    break;
                case 'mobile':
                    drawText(page, '✓', x + 16 + 118 + 145 + 147, y, 20, font);
                    break;
            }
        }
    });
}

function processBankInfoChange(page, font, body, y, x) {
    y += 429
    drawText(page, '✓', x, y, 20, font);

    const bankTypes = ['benefit_sickness', 'loans', 'peso'];

    bankTypes.forEach(type => {
        let bank = body[`bank_info_${type}_bank`]
        let branch = body[`bank_info_${type}_branch`]
        let account = body[`bank_info_${type}_account`]
        switch (type) {
            case 'benefit_sickness':
                drawText(page, '✓', x + 16, y + 31, 20, font);

                drawText(page, bank, x + 130, y + 31 + 9, 8, font);
                drawText(page, branch, x + 275, y + 31 + 9, 8, font);
                drawText(page, account, x + 438, y + 31 + 9, 8, font);
                break;
            case 'loans':
                drawText(page, '✓', x + 16, y + 31 + 21, 20, font);

                drawText(page, bank, x + 130, y + 31 + 22, 8, font);
                drawText(page, branch, x + 275, y + 31 + 22, 8, font);
                drawText(page, account, x + 438, y + 31 + 22, 8, font);
                break;
            case 'peso':
                drawText(page, '✓', x + 16, y + 31 + 21 + 16, 20, font);

                drawText(page, bank, x + 130, y + 31 + 21 + 17, 8, font);
                drawText(page, branch, x + 275, y + 31 + 21 + 17, 8, font);
                drawText(page, account, x + 438, y + 31 + 21 + 17, 8, font);
                break;
        }
    })

}

function processRecordStatusChange(page, font, body, y, x) {
    y += 514
    x -= 1
    drawText(page, '✓', x, y, 20, font);
    const docs = body.record_status_docs || '';
    if (docs) {
        x += 220
        y += 12
        drawText(page, docs, x, y, 9, font);
    }

}

function processBeneficiaryChange(page, font, body, y, x) {
    y += 538
    x -= 1
    drawText(page, '✓', x, y, 20, font);
    const beneficiaries = [];
    Object.keys(body).forEach(key => {
        const match = key.match(/^beneficiary_(\d+)_(last|first|middle|suffix|dob|relationship|action)$/);
        if (match) {
            const index = parseInt(match[1], 10);
            const field = match[2];

            if (!beneficiaries[index]) beneficiaries[index] = {};
            beneficiaries[index][field] = body[key];
        }
    });

    // Collect all beneficiary data
    // const beneficiaries = [];
    //
    y += 30
    x += 24


    let initialX = x;
    beneficiaries.forEach((b, i) => {
        x = initialX;
        let name = [
            b.last,
            b.first,
            b.middle,
            b.suffix
        ].filter(Boolean).join(' ');

        drawText(page, name, x, y, 8, font);
        x += 250
        drawText(page, b.relationship, x, y, 8, font);

        const dob = new Date(b.dob)
        const month = String(dob.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const day = String(dob.getDate()).padStart(2, '0');
        const year = String(dob.getFullYear());

        x += 110
        drawTextWithSpacing(page, month, x, y, 7);
        drawTextWithSpacing(page, day, x + 29, y, 8);
        drawTextWithSpacing(page, year, x + 30 + 28, y, 8);

        x += 113
        if (b.action === 'New/Additional') {
            drawText(page, '✓', x, y - 6, 20, font);
        } else {
            drawText(page, '✓', x, y + 2, 20, font);
        }
        y += 19
    });
}

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});