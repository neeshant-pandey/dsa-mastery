import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import PatternDetail from './pages/PatternDetail';

function App() {
    return (
        <div className="app">
            <header className="header">
                <div className="container header-content">
                    <div className="logo">
                        <span>🎯</span>
                        <span>DSA Trainer</span>
                    </div>
                    <nav className="nav">
                        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            Dashboard
                        </NavLink>
                        <NavLink to="/patterns" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            Patterns
                        </NavLink>
                    </nav>
                </div>
            </header>

            <main className="main container">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/patterns" element={<Home showPatterns />} />
                    <Route path="/pattern/:id" element={<PatternDetail />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
