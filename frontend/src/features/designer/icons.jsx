import { Palette, HelpCircle } from "lucide-react";
import NamedIcon from "../../components/ui/NamedIcon";

export const DynamicIcon = (props) => <NamedIcon empty={Palette} fallback={HelpCircle} {...props} />;
