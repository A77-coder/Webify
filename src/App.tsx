import NetworkGraph from './components/NetworkGraph';
import Sidebar from './components/Sidebar';
import NotePage from './components/NotePage';
import SaveButton from './components/SaveButton';

function App() {
  return (
    <div className="flex w-screen h-screen overflow-hidden bg-[var(--color-bg-primary)]">
      {/* Note Page Overlay */}
      <NotePage />

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 relative">
        <NetworkGraph />
        {/* Save/Load Button */}
        <SaveButton />
      </div>
    </div>
  );
}

export default App;

