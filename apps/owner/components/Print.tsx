"use client";
export default function Print() { return <button type="button" className="quiet noprint" onClick={() => window.print()}>Print ticket</button>; }
