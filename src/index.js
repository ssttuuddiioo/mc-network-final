import React from "react";
import ReactDOM from "react-dom";
import { AppleWatchDock } from "./AppleWatchDock";

import "./styles.css";

function App() {
  return <AppleWatchDock />;
}

const rootElement = document.getElementById("root");
ReactDOM.render(<App />, rootElement);
