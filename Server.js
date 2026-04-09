const express = require("express");
const { PDFDocument } = require("pdf-lib");
const multer = require("multer");
const fs = require("fs");

const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/sign-pdf", upload.single("pdf"), async (req, res) => {
  try {
    const pdfBytes = fs.readFileSync(req.file.path);

    const pdfDoc = await PDFDocument.load(pdfBytes);

    const pages = pdfDoc.getPages();
    const firstPage = pages[0];

    // Signature image load karo
    const signatureImageBytes = fs.readFileSync("signature.png");
    const signatureImage = await pdfDoc.embedPng(signatureImageBytes);

    // Position set karo (adjust kar sakti ho)
    firstPage.drawImage(signatureImage, {
      x: 400,
      y: 50,
      width: 150,
      height: 50,
    });

    const pdfBytesSigned = await pdfDoc.save();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=signed.pdf",
    });

    res.send(Buffer.from(pdfBytesSigned));
  } catch (err) {
    console.error(err);
    res.status(500).send("Error signing PDF");
  }
});

app.listen(3000, () => console.log("Server running"));
