import jsPDF from "jspdf";

interface GeneratePDFProps {
  name: string;
  signature: string | null;
  agreementText: string;
  logoBase64?: string;
}

export const generatePDF = async ({
  name,
  signature,
  agreementText,
  logoBase64,
}: GeneratePDFProps) => {
  const doc = new jsPDF();
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = 20;

  // Header
  if (logoBase64) {
    const imgWidth = 70;
    const imgHeight = (476 / 1564) * imgWidth;

    doc.addImage(logoBase64, "PNG", margin, 12, imgWidth, imgHeight);
  } else {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("PREMIUM FITNESS CENTER", margin, 25);
  }

  yPos = 35;
  doc.setDrawColor(220);
  doc.line(margin, yPos, width - margin, yPos);

  // Title
  yPos += 15;
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("MEMBERSHIP AGREEMENT", width / 2, yPos, { align: "center" });

  // Details Box
  yPos += 10;
  const boxHeight = 25;

  doc.setFillColor(248, 248, 248);
  doc.rect(margin, yPos, width - margin * 2, boxHeight, "F");
  doc.setDrawColor(230);
  doc.rect(margin, yPos, width - margin * 2, boxHeight, "S");

  doc.setFontSize(10);

  doc.setFont("helvetica", "bold");
  doc.text("Member Name:", margin + 10, yPos + 15);
  doc.setFont("helvetica", "normal");
  doc.text(name, margin + 45, yPos + 15);

  doc.setFont("helvetica", "bold");
  doc.text("Date:", width - margin - 40, yPos + 15);
  doc.setFont("helvetica", "normal");
  doc.text(new Date().toLocaleDateString(), width - margin - 15, yPos + 15);

  // Terms
  yPos += 45;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TERMS & CONDITIONS", margin, yPos);

  yPos += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(50);

  const splitText = doc.splitTextToSize(agreementText, width - margin * 2);

  for (let i = 0; i < splitText.length; i++) {
    if (yPos > height - 60) {
      doc.addPage();
      yPos = 20;
    }
    doc.text(splitText[i], margin, yPos);
    yPos += 5;
  }

  // Signature
  if (yPos > height - 50) {
    doc.addPage();
    yPos = 30;
  } else {
    yPos += 20;
  }

  doc.line(margin, yPos, margin + 80, yPos);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Authorized Signature", margin, yPos + 5);

  if (signature) {
    doc.addImage(signature, "PNG", margin, yPos - 25, 60, 20);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.text(`Digitally signed by ${name}`, margin, yPos + 10);
    doc.text(`Timestamp: ${new Date().toLocaleString()}`, margin, yPos + 14);
  }

  doc.save(`${name.replace(/\s/g, "_")}_Agreement.pdf`);
};
