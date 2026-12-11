interface ReceiptImageDetails {
  title: string;
  amount: string;
  rows: string[][];
  note: string | null;
}

export function createReceiptImage({ title, amount, rows, note }: ReceiptImageDetails) {
  const canvas = document.createElement("canvas");
  canvas.width = 840;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Receipt image unavailable.");

  const noteLines: string[] = [];
  context.font = "600 23px sans-serif";
  for (const paragraph of note?.split(/\r?\n/) ?? []) {
    let line = "";
    for (const character of paragraph) {
      if (context.measureText(line + character).width > 696) {
        noteLines.push(line);
        line = "";
      }
      line += character;
    }
    noteLines.push(line);
  }
  const noteY = 367 + rows.length * 64;
  const footerY = noteY + (noteLines.length ? 46 + noteLines.length * 32 : 0);
  canvas.height = footerY + 83;

  context.fillStyle = "#f8fafc";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.roundRect(28, 28, 784, canvas.height - 56, 30);
  context.fill();

  context.fillStyle = "#dcfce7";
  context.beginPath();
  context.arc(420, 118, 34, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#047857";
  context.lineWidth = 5;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(406, 118);
  context.lineTo(416, 128);
  context.lineTo(435, 108);
  context.stroke();

  context.textAlign = "center";
  context.fillStyle = "#047857";
  context.font = "600 26px sans-serif";
  context.fillText(title, 420, 194);
  context.fillStyle = "#0f172a";
  context.font = "700 62px sans-serif";
  context.fillText(amount, 420, 267, 696);

  context.strokeStyle = "#e2e8f0";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(72, 310);
  context.lineTo(768, 310);
  context.stroke();

  rows.forEach(([label, value], index) => {
    const y = 367 + index * 64;
    context.font = "23px sans-serif";
    context.textAlign = "left";
    context.fillStyle = "#475569";
    context.fillText(label, 72, y);
    context.font = "600 23px sans-serif";
    context.textAlign = "right";
    context.fillStyle = "#0f172a";
    context.fillText(value, 768, y, 460);
  });

  if (noteLines.length) {
    context.textAlign = "left";
    context.font = "23px sans-serif";
    context.fillStyle = "#475569";
    context.fillText("Note", 72, noteY);
    context.font = "600 23px sans-serif";
    context.fillStyle = "#0f172a";
    noteLines.forEach((line, index) => context.fillText(line, 72, noteY + (index + 1) * 32));
  }

  context.textAlign = "center";
  context.font = "600 22px sans-serif";
  context.fillStyle = "#475569";
  context.fillText("CA Bank", 420, footerY);

  // Encode synchronously so a click can open the native share sheet immediately.
  const dataUrl = canvas.toDataURL("image/png");
  const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (character) => character.charCodeAt(0));
  return new File([bytes], "ca-bank-transfer-receipt.png", { type: "image/png" });
}
