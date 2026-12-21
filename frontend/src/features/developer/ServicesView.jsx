import { motion } from "framer-motion";
import useResource from "../../hooks/useResource";
import { DynamicIcon } from "./icons";
import { getDeveloperServices } from "../../api/public-api";

export const ServicesView = () => {
  const { data, fallback } = useResource("developer-services", getDeveloperServices);

  const services = data || [];
  if (fallback) return fallback;
  if (services.length === 0) return <div className="services-grid">No services found.</div>;

  return (
    <motion.div className="services-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {services.map((service, i) => (
        <motion.div
          key={service._id || i}
          className="service-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="service-icon-box">
            <DynamicIcon name={service.icon} size={24} />
          </div>
          <div className="service-content">
            <h3>{service.title}</h3>
            <p>{service.desc}</p>
          </div>
          <div className="service-tags">
            {service.tags?.map((tag) => (
              <span key={tag} className="service-pill">{tag}</span>
            ))}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default ServicesView;
