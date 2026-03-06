import { LIGHTS } from './config/lights';
import { useLights } from './hooks/useLights';
import { LightButton } from './components/LightButton';

export default function App() {
  const { states, loading, error, refetch, control } = useLights();

  return (
    <main className="app">
      <header className="app__header">
        <h1 className="app__title">Lights</h1>
        <button onClick={() => void refetch()} aria-label="Refresh light states" className="app__refresh">
          ↻
        </button>
      </header>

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
          {LIGHTS.map((light) => (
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
