import React from "react";
import { MotionConfig } from "framer-motion";
import HomePage from "./pages/Home";
import Gate from "./components/Gate";

const App = () => (
  <MotionConfig reducedMotion="user">
    <Gate><HomePage /></Gate>
  </MotionConfig>
);

export default App;
