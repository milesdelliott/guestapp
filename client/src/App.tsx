import { LIGHTS } from './config/lights';
import { useLights } from './hooks/useLights';
import { useActiveTab } from './hooks/useActiveTab';
import { LightButton } from './components/LightButton';

export default function App() {
  const { states, loading, error, refetch, control } = useLights();

  const tabs = ['All', ...Array.from(new Set(
    LIGHTS.map((l) => l.area).filter((a): a is string => Boolean(a))
  ))];

  const { activeTab, setTab } = useActiveTab(tabs);

  const visibleLights =
    activeTab === 'All' ? LIGHTS : LIGHTS.filter((l) => l.area === activeTab);

  return (
    <main className="app">
      <header className="app__header">
        <h1 className="app__title">Lights</h1>
        <button onClick={() => void refetch()} aria-label="Refresh light states" className="app__refresh">
          ↻
        </button>
      </header>

      {tabs.length > 1 && (
        <nav className="tabs" aria-label="Filter by area">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`tabs__tab${activeTab === tab ? ' tabs__tab--active' : ''}`}
              onClick={() => setTab(tab)}
              aria-current={activeTab === tab ? 'true' : undefined}
            >
              {tab}
            </button>
          ))}
        </nav>
      )}

      {error && (
        <div className="app__error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="app__loading" aria-live="polite">
          Loading…
        </div>
      ) : (
        <div className="light-grid">
          {visibleLights.map((light) => (
            <LightButton
              key={light.id}
              light={light}
              state={states[light.entityId]}
              onPress={control}
            />
          ))}
        </div>
      )}
    </main>
  );
}
