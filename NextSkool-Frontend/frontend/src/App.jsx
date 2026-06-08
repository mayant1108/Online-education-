import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Lead from './pages/Lead';


const App = () => {
  return (
    <div>
        <BrowserRouter>
            <Routes>
                <Route path="/leads" element={<Lead />} />
            </Routes>
        </BrowserRouter>
    </div>
  )
}

export default app;