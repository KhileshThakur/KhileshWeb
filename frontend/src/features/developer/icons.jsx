import { Terminal, Code2 } from "lucide-react";
import NamedIcon from "../../components/ui/NamedIcon";

export const DynamicIcon = (props) => <NamedIcon empty={Terminal} fallback={Code2} {...props} />;
