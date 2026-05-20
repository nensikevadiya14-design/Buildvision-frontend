import useStore from '../store/useStore';
import FurniturePanel from './FurniturePanel';
import PropertiesPanel from './PropertiesPanel';
import RoomsPanel from './RoomsPanel';
import MaterialsPanel from './MaterialsPanel';
import LightingPanel from './LightingPanel';
import LayersPanel from './LayersPanel';
import FlatPanel from './FlatPanel';
import OpeningsPanel from './OpeningsPanel';

const titles = {
  furnish: 'Furnish', openings: 'Doors & Windows', materials: 'Materials',
  lighting: 'Lighting', props: 'Properties', layers: 'Layers', rooms: 'Rooms', flat: 'Flat Setup',
};

function PanelContent({ panel }) {
  switch (panel) {
    case 'furnish': return <FurniturePanel />;
    case 'openings': return <OpeningsPanel />;
    case 'materials': return <MaterialsPanel />;
    case 'lighting': return <LightingPanel />;
    case 'props': return <PropertiesPanel />;
    case 'layers': return <LayersPanel />;
    case 'rooms': return <RoomsPanel />;
    case 'flat': return <FlatPanel />;
    default: return <div style={{ padding: 12, color: 'var(--text3)', fontSize: 11 }}>Select a panel</div>;
  }
}

export default function Sidebar() {
  const { sidebarOpen, sidebarPanel, closeSidebar } = useStore();

  return (
    <div style={{
      width: sidebarOpen ? 260 : 0, background: 'var(--surface)',
      borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
      flexShrink: 0, overflow: 'hidden', transition: 'width .2s',
    }}>
      <div style={{ padding: '10px 12px 7px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 13 }}>{titles[sidebarPanel] || 'Panel'}</div>
        <button onClick={closeSidebar} style={{ width: 22, height: 22, borderRadius: 4, border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--text3)', fontSize: 16 }}>×</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <PanelContent panel={sidebarPanel} />
      </div>
    </div>
  );
}
