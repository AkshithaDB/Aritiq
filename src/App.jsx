import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css'
import Writer from './components/writer/writer';
import Profile from './components/writer/Profile';
import ViewArticle from './components/writer/ViewArticle';
import PublisherDashboard from './components/publisher/PublisherDashboard';
import EditArticle from './components/writer/EditArticle';
import UserHome from './components/user/user';
import UserArticle from './components/user/UserArticle';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Writer />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/article/:id" element={<ViewArticle />} />
        <Route path="/edit/:id" element={<EditArticle />} />
        <Route path="/publisher" element={<PublisherDashboard />} />
        <Route path="/user" element={<UserHome />} />
        <Route path="/user/article/:id" element={<UserArticle />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
