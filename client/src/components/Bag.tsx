/** The checked woven bag: the site's one illustration. */
export function Bag() {
  return (
    <svg className="bag" viewBox="0 0 420 400" aria-hidden="true">
      <defs>
        <pattern id="check" width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill="#fff" />
          <path fill="#1c3fae" fillOpacity=".8" d="M0 0h18v60H0zM0 0h60v18H0z" />
          <path fill="#d62f3a" fillOpacity=".8" d="M34 0h10v60H34zM0 34h60v10H0z" />
        </pattern>
      </defs>
      <g fill="none" stroke="#14235c" strokeWidth="13" strokeLinecap="round">
        <path d="M130 130V82c0-64 160-64 160 0v48" />
      </g>
      <path d="M48 112h324l22 250q1 18-18 18H44q-19 0-18-18z" fill="url(#check)" stroke="#14235c" strokeWidth="5" strokeLinejoin="round" />
      <path d="M48 112h324l3 30H45z" fill="#14235c" />
      <path d="M62 127h296" stroke="#fff" strokeWidth="3" strokeDasharray="7 6" />
    </svg>
  );
}
