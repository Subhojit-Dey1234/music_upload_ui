import './App.css'
import MusicUploadUI from "./components/MusicUploadUI.jsx";
import { Route, Routes } from 'react-router-dom';
import MusicListByUser from "./components/MusicListByUser.jsx";

function App() {
  return (
    <>
    <Routes>
        <Route path="/music" element={<MusicUploadUI/>} />
        <Route path="/" element={<MusicListByUser/>} />
    </Routes>
    </>
  )
}

export default App
