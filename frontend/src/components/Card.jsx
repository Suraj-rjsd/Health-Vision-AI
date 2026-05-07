import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = false,
  as: Component = 'div',
  ...props
}) => {
  const classes = hover ? 'glass-card-hover' : 'glass-card';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Component className={`${classes} ${className}`} {...props}>
        {children}
      </Component>
    </motion.div>
  );
};

export default Card;
