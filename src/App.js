import React from "react";
import { MotionConfig } from "framer-motion";
import HomePage from "./pages/Home";

const App = () => (
  <MotionConfig reducedMotion="user">
    <HomePage />
  </MotionConfig>
);

export default App;
