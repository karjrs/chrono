// CSV that a Polish Excel opens in columns with the letters intact: semicolons,
// UTF-8 BOM, CRLF rows, every field quoted with inner quotes doubled.
export const toCsv = (rows: (string | number)[][]) =>
  `\uFEFF${rows
    .map((row) =>
      row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(";"),
    )
    .join("\r\n")}\r\n`;
