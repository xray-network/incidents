const paths = {
  out: "m5 19 14-14M6 5h13v13",
  up: "M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18",
  down: "M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3",
  right: "M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3",
}

export function Arrow({ dir = "out" }: { dir?: keyof typeof paths }) {
  return (
    <svg
      className="inc-arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[dir]} />
    </svg>
  )
}
