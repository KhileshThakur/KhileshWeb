import useResource from "../../hooks/useResource";
import { DynamicIcon } from "./icons";
import { getDesignerTools } from "../../api/public-api";

export const ToolsView = () => {
  const { data: tools = [], fallback } = useResource("designer-tools", getDesignerTools);
  if (fallback) return fallback;

  return (
    <ul className="tool-tiles">
      {tools.map((tool) => (
        <li key={tool._id || tool.id || tool.name}>
          <DynamicIcon name={tool.icon} size={34} />
          <b>{tool.name}</b>
          <span>{tool.level}</span>
        </li>
      ))}
    </ul>
  );
};

export default ToolsView;
