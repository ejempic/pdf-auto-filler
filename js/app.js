// Handle form selection
$('.form-option').on('click', function () {
    const formFile = $(this).data('form');
    const templateFile = $(this).data('template');
    // Save selected PDF
    window.selectedForm = formFile;

    // Load the HTML template for fields
    if (templateFile) {
        $('#formContainer').load(templateFile, function () {
            console.log(`Loaded form template: ${templateFile}`);
        });
    }
});

// Handle PDF generation dynamically
$(document).on('submit', '#pdfForm', async function (e) {
    e.preventDefault();

    try {
        const existingPdfBytes = await fetch(window.selectedForm).then(res => res.arrayBuffer());
        const pdfDoc = await PDFLib.PDFDocument.load(existingPdfBytes);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const { height } = firstPage.getSize();

        // Example only — adjust coordinates for actual form
        const lastname = $('#lastname').val();
        const firstname = $('#firstname').val();
        const middlename = $('#middlename').val();
        const address = $('#address').val();
        const idnum = $('#idnum').val();

        firstPage.drawText(lastname, { x: 100, y: height - 150, size: 12 });
        firstPage.drawText(firstname, { x: 250, y: height - 150, size: 12 });
        firstPage.drawText(middlename, { x: 400, y: height - 150, size: 12 });
        firstPage.drawText(address, { x: 100, y: height - 180, size: 12 });
        firstPage.drawText(idnum, { x: 100, y: height - 210, size: 12 });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'sss-e4-filled.pdf';
        link.click();

        $('#pdfStatus').text('✅ PDF generated successfully!');
    } catch (err) {
        console.error(err);
        $('#pdfStatus').text('❌ Failed to generate PDF');
    }
});
