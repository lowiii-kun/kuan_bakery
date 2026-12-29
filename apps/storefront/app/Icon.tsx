const P = {
  basket: "M4 10h16l-1.5 9h-13zM8 10l3-6M16 10l-3-6", arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6",
  plus: "M12 5v14M5 12h14", minus: "M5 12h14", check: "M4 13l5 5L20 6", x: "M6 6l12 12M18 6L6 18",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1", down: "M12 4v11M7 11l5 5 5-5M5 20h14", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  phone: "M5 4h4l2 5-2 2c1 3 3 5 6 6l2-2 4 2v3c-9 1-17-7-16-16z", mail: "M3 6h18v12H3zM3 7l9 7 9-7", chat: "M4 5h16v11H10l-5 4v-4H4z",
  print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z", search: "M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14M16 16l5 5",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8v4", cash: "M3 7h18v10H3zM12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4", mobile: "M7 3h10v18H7zM11 18h2",
  wheat: "M12 22V8M12 8c-2-1-3-3-3-5 2 0 3 2 3 5 0-3 1-5 3-5 0 2-1 4-3 5M12 15c-3 0-5-2-5-4 3 0 5 1 5 4 0-3 2-4 5-4 0 2-2 4-5 4",
  home: "M4 11l8-7 8 7M6 10v10h12V10", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  loaf: "M4 11c-2-4 3-6 8-6s10 2 8 6v8H4zM9 8l-1 3M14 8l-1 3", gear: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4", out: "M10 4H5v16h5M9 12h11M16 8l4 4-4 4",
};
export default function I({ n }: { n: keyof typeof P }) {
  return <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;
}
