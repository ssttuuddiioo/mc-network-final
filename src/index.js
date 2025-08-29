import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import { CompanyGrid } from "./components/CompanyGrid";
import { CompanyDetail } from "./components/CompanyDetail";
import { AdminPanel } from "./components/AdminPanel";

import "./styles.css";

function App() {
  return (
    <Router>
      <Switch>
        <Route exact path="/" component={CompanyGrid} />
        <Route path="/company/:id" component={CompanyDetail} />
        <Route path="/admin" component={AdminPanel} />
      </Switch>
    </Router>
  );
}

const rootElement = document.getElementById("root");
ReactDOM.render(<App />, rootElement);
