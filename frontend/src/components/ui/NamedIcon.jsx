import * as Icons from "lucide-react";

const lookup = (name) => Icons[name] || Icons[name.charAt(0).toUpperCase() + name.slice(1)];

/**
 * Renders a lucide icon from a string name stored in the database ("Code2" or "code2").
 *   empty    - icon when no name is given (null renders nothing)
 *   fallback - icon when the name doesn't exist
 */
export default function NamedIcon({ name, size = 24, empty = Icons.HelpCircle, fallback = Icons.HelpCircle, ...props }) {
  const Component = name ? lookup(name) || fallback : empty;
  return Component ? <Component size={size} {...props} /> : null;
}
