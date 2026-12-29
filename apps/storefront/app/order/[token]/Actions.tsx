"use client";
import I from "../../Icon";
export default function Actions({ code }: { code: string }) {
  return (
    <div className="row noprint">
      <button onClick={() => window.print()}><I n="print" />Print or save as PDF</button>
      <button className="quiet" onClick={() => navigator.clipboard.writeText(code)}><I n="copy" />Copy order code</button>
    </div>
  );
}
