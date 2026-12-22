// Everything the command palette (Ctrl/Cmd+K) can jump to.
// `to` = in-app route (tabs are deep-linked with #hash); `href` = external link.
export const NAV_COMMANDS = [
  { group: "Pages", label: "Home", to: "/" },
  { group: "Pages", label: "Profile", to: "/profile" },
  { group: "Developer", label: "Work", to: "/developer#work" },
  { group: "Developer", label: "Skills", to: "/developer#skills" },
  { group: "Developer", label: "Services", to: "/developer#services" },
  { group: "Designer", label: "Gallery", to: "/designer#work" },
  { group: "Designer", label: "Tools", to: "/designer#tools" },
  { group: "Designer", label: "Studio", to: "/designer#studio" },
  { group: "Blogger", label: "Articles", to: "/blogger#feed" },
  { group: "Blogger", label: "Roadmaps", to: "/blogger#roadmaps" },
  { group: "Blogger", label: "Snippets", to: "/blogger#snippets" },
  { group: "Creator", label: "Sketches", to: "/creator#artworks" },
  { group: "Creator", label: "Writings", to: "/creator#library" },
  { group: "Creator", label: "Vision", to: "/creator#vision" },
  { group: "Links", label: "GitHub", href: "https://github.com/KhileshThakur" },
  { group: "Links", label: "LinkedIn", href: "https://www.linkedin.com/in/khilesh-thakur-a09865228" },
  { group: "Links", label: "Email", href: "mailto:omthakur6640@gmail.com" },
  { group: "System", label: "Admin", to: "/admin" },
];
