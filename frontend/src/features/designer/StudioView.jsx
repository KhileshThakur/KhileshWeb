import { motion } from "framer-motion";
import useResource from "../../hooks/useResource";
import { DynamicIcon } from "./icons";
import { getDesignerServices } from "../../api/public-api";

export const StudioView = () => {
  const { data: services = [], fallback } = useResource("designer-services", getDesignerServices);
  if (fallback) return fallback;

  return (
    <div className="studio-grid">
      {services.map((service, i) => (
        <motion.div
          key={i}
          className="service-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="service-icon-box">
            <DynamicIcon name={service.icon} size={24} />
          </div>
          <div className="service-title">{service.title}</div>
          <p className="service-desc">{service.desc}</p>
          <ul className="service-list">
            {service.items && service.items.map((item, j) => (
              <li key={j} className="service-item">
                <span className="service-check">+</span> {item}
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  );
};

export default StudioView;
