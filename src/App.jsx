import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./components/home";
import Auth from "./components/login";
import Onboarding from "./components/Onboarding";
import Steps from "./components/steps";
import About from "./components/about";
import Mainhome from "./components/Main-Home/mainhome";
import Project from "./components/Main-Home/project";
import Contact from "./components/Contact";
import How_we_work from "./components/how_we_work";
import UserProfile from "./components/Main-Home/UserProfile";
import BuilderProfile from "./components/Builder-Home/BuilderProfile";
import ProjectDetails from "./components/Main-Home/ProjectDetails";
import Templates from "./components/Main-Home/Templates";
import Pricing from "./components/Main-Home/Pricing";
import Community from "./components/Main-Home/Community";
import UserProjects from "./components/Main-Home/UserProjects";
import AIPlannerPage from "./components/Main-Home/AIPlannerPage";
import AI3DModelPage from "./components/Main-Home/AI3DModelPage";
import AITexturePage from "./components/Main-Home/AITexturePage";
import AIFurniturePage from "./components/Main-Home/AIFurniturePage";
import Admin from "./pages/admin_dashboard";
import Builder_Dashboard_Perfect from "./pages/Builder_Dashboard_Perfect";
import BuilderHome from "./components/Builder-Home/BuilderHome";
import BuilderTemplates from "./components/Builder-Home/BuilderTemplates";
import BuilderPricing from "./components/Builder-Home/BuilderPricing";
import BuilderCommunity from "./components/Builder-Home/BuilderCommunity";
import BuilderUserProjects from "./components/Builder-Home/BuilderUserProjects";
import BuilderProjectDetails from "./components/Builder-Home/BuilderProjectDetails";
import Editor from "./pages/Editor";
import Chatbot from "./components/Chatbot";

function App() {
  const location = useLocation();
  const hideChatbotPaths = ["/editor"];
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/steps" element={<Steps />} />       
        <Route path="/about" element={<About />} />     
        <Route path="/mainhome" element={<Mainhome />} />  
        <Route path="/project" element={<Project />} /> 
        <Route path="/contact" element={<Contact/>} />
        <Route path="/how_We_work" element={<How_we_work/>} />
        <Route path="/userprofile" element={<UserProfile />} />
        <Route path="/project-details" element={<ProjectDetails />} />
        <Route path="/project_details" element={<ProjectDetails />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/pricing" element={<Pricing />} />
         <Route path="/community" element={<Community />} />
         <Route path="/projects" element={<UserProjects />} />
        <Route path="/ai-planner" element={<AIPlannerPage />} />
        <Route path="/ai-3d-model" element={<AI3DModelPage />} />
        <Route path="/ai-texture" element={<AITexturePage />} />
        <Route path="/ai-furniture" element={<AIFurniturePage />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/builder-home" element={<BuilderHome />} />
        <Route path="/builder-templates" element={<BuilderTemplates />} />
        <Route path="/builder-pricing" element={<BuilderPricing />} />
        <Route path="/builder-community" element={<BuilderCommunity />} />
        <Route path="/builder-projects" element={<BuilderUserProjects />} />
        <Route path="/builder-project-details" element={<BuilderProjectDetails />} />
        <Route path="/builder" element={<Builder_Dashboard_Perfect />} />
        <Route path="/builder-profile" element={<BuilderProfile />} />
        <Route path="/editor" element={<Editor />} />
       </Routes>
       {!hideChatbotPaths.includes(location.pathname) && <Chatbot />}
    </>
  );
}

export default App;