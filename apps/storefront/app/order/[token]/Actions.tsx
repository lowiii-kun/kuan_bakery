"use client";
export default function Actions({ code }: { code: string }) {
  return (
    <div className="row noprint">
      <button onClick={() => window.print()}>Print or save as PDF</button>
      <button className="quiet" onClick={() => navigator.clipboard.writeText(code)}>Copy order code</button>
    </div>
  );
}
