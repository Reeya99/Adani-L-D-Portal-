import React from 'react';
import { motion } from 'framer-motion';
import { pageTransitionVariants } from '../../utils/motion';

export function PageWrapper({ children }) {
  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}
