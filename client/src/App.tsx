import { Route, Switch } from "wouter";
import Home from "./pages/Home";
import WeeklyGrid from "./pages/WeeklyGrid";
import ComingSoon from "./pages/ComingSoon";
import Books from "./pages/Books";

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/weekly" component={WeeklyGrid} />

      <Route path="/books" component={Books} />

      <Route path="/nature">
        <ComingSoon title="Nature Study" />
      </Route>

      <Route path="/portfolio">
        <ComingSoon title="Portfolio" />
      </Route>

      <Route>
        <ComingSoon title="Page not found" />
      </Route>
    </Switch>
  );
}



