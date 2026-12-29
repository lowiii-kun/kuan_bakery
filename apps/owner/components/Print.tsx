"use client";
import I from "./Icon";
export default function Print() { return <button type="button" className="quiet noprint" onClick={() => window.print()}><I n="print" />Print ticket</button>; }
